import { prisma } from "@/lib/prisma";
import { writeAudit, notify } from "@/lib/audit";
import { nextAccountNumber, nextReference } from "@/lib/reference";
import { formatRupiah, todayISO, uid } from "@/lib/format";
import { TenantError } from "@/lib/tenant";

export class FinanceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FinanceError";
  }
}

async function awardXp(
  tx: {
    xpEvent: { create: (args: { data: { schoolId: number; studentId: number; userId?: number; amount: number; reason: string } }) => Promise<unknown> };
  },
  input: {
    schoolId: number;
    studentId: number;
    userId?: number;
    amount: number;
    reason: string;
  },
) {
  await tx.xpEvent.create({ data: input });
}

async function maybeBadges(schoolId: number, studentId: number) {
  const [account, depositCount, goals] = await Promise.all([
    prisma.savingsAccount.findUnique({ where: { studentId } }),
    prisma.transaction.count({
      where: { schoolId, studentId, type: "deposit", status: "completed" },
    }),
    prisma.savingsGoal.findMany({ where: { schoolId, studentId } }),
  ]);
  const codes: string[] = [];
  if (depositCount >= 1) codes.push("first_save");
  if (depositCount >= 4) codes.push("rajin");
  if ((account?.balance ?? 0) >= 100000) codes.push("milestone_100k");
  if ((account?.balance ?? 0) >= 500000) codes.push("milestone_500k");
  if ((account?.balance ?? 0) >= 1000000) codes.push("milestone_1m");
  if (goals.some((g) => g.status === "achieved")) codes.push("first_goal");

  const badges = await prisma.badge.findMany({ where: { code: { in: codes } } });
  for (const badge of badges) {
    await prisma.studentBadge.upsert({
      where: { studentId_badgeId: { studentId, badgeId: badge.id } },
      update: {},
      create: { schoolId, studentId, badgeId: badge.id },
    });
  }
}

export async function ensureSavingsAccount(schoolId: number, studentId: number) {
  const existing = await prisma.savingsAccount.findUnique({ where: { studentId } });
  if (existing) {
    if (existing.schoolId !== schoolId) throw new TenantError();
    return existing;
  }
  return prisma.savingsAccount.create({
    data: {
      schoolId,
      studentId,
      accountNumber: await nextAccountNumber(schoolId),
      balance: 0,
      status: "active",
    },
  });
}

type DepositInput = {
  schoolId: number;
  studentId: number;
  amount: number;
  transactionDate?: string;
  paymentMethod?: string;
  notes?: string;
  collectorUserId: number;
  idempotencyKey?: string | null;
  handoverStatus?: string;
};

export async function createDeposit(input: DepositInput) {
  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    throw new FinanceError("Nominal setoran harus lebih dari 0.");
  }

  const settings = await prisma.schoolSetting.findUnique({ where: { schoolId: input.schoolId } });
  if (settings && input.amount < settings.minDeposit) {
    throw new FinanceError(`Minimal setoran ${formatRupiah(settings.minDeposit)}.`);
  }
  if (settings && input.amount > settings.maxDeposit) {
    throw new FinanceError(`Maksimal setoran ${formatRupiah(settings.maxDeposit)}.`);
  }

  if (input.idempotencyKey) {
    const existing = await prisma.transaction.findFirst({
      where: { schoolId: input.schoolId, idempotencyKey: input.idempotencyKey },
    });
    if (existing) return { transaction: existing, duplicate: true as const };
  }

  const result = await prisma.$transaction(async (tx) => {
    const student = await tx.student.findFirst({
      where: { id: input.studentId, schoolId: input.schoolId },
      include: { account: true, class: true, parents: true },
    });
    if (!student || student.status !== "active") {
      throw new FinanceError("Siswa tidak aktif atau tidak ditemukan.");
    }

    let account = student.account;
    if (!account) {
      account = await tx.savingsAccount.create({
        data: {
          schoolId: input.schoolId,
          studentId: student.id,
          accountNumber: `TS-${String((await tx.savingsAccount.count({ where: { schoolId: input.schoolId } })) + 1).padStart(6, "0")}`,
          balance: 0,
          status: "active",
        },
      });
    }
    if (account.status !== "active") {
      throw new FinanceError("Rekening tabungan tidak aktif.");
    }

    const date = input.transactionDate || todayISO();
    const reference = await nextReference(input.schoolId, "deposit", date);
    const balanceBefore = account.balance;
    const balanceAfter = balanceBefore + input.amount;

    const transaction = await tx.transaction.create({
      data: {
        uuid: uid("trx"),
        schoolId: input.schoolId,
        savingsAccountId: account.id,
        studentId: student.id,
        classId: student.classId,
        referenceNumber: reference,
        type: "deposit",
        amount: input.amount,
        direction: "credit",
        balanceBefore,
        balanceAfter,
        status: "completed",
        handoverStatus: input.handoverStatus ?? "pending",
        transactionDate: date,
        paymentMethod: input.paymentMethod ?? "tunai",
        notes: input.notes,
        createdById: input.collectorUserId,
        collectorUserId: input.collectorUserId,
        idempotencyKey: input.idempotencyKey || null,
      },
    });

    await tx.savingsAccount.update({
      where: { id: account.id },
      data: { balance: balanceAfter },
    });

    await tx.ledgerEntry.create({
      data: {
        schoolId: input.schoolId,
        transactionId: transaction.id,
        accountId: account.id,
        direction: "credit",
        amount: input.amount,
        balanceAfter,
      },
    });

    const goals = await tx.savingsGoal.findMany({
      where: { schoolId: input.schoolId, studentId: student.id, status: "active" },
    });
    for (const goal of goals) {
      const next = Math.min(goal.targetAmount, goal.currentAmount + input.amount);
      await tx.savingsGoal.update({
        where: { id: goal.id },
        data: {
          currentAmount: next,
          status: next >= goal.targetAmount ? "achieved" : "active",
        },
      });
    }

    await awardXp(tx, {
      schoolId: input.schoolId,
      studentId: student.id,
      userId: input.collectorUserId,
      amount: 10,
      reason: "Menabung",
    });

    return { transaction, student, balanceAfter };
  });

  await writeAudit({
    schoolId: input.schoolId,
    userId: input.collectorUserId,
    action: "create",
    entityType: "transaction",
    entityId: result.transaction.id,
    newValues: {
      reference: result.transaction.referenceNumber,
      amount: input.amount,
      studentId: input.studentId,
    },
  });

  const parentLinks = await prisma.studentParent.findMany({
    where: { studentId: input.studentId },
    include: { parent: true },
  });
  for (const link of parentLinks) {
    if (link.parent.userId) {
      await notify({
        schoolId: input.schoolId,
        userId: link.parent.userId,
        category: "transaksi",
        title: "Setoran baru",
        body: `${result.student.name} baru saja menabung ${formatRupiah(input.amount)}. Saldo saat ini ${formatRupiah(result.balanceAfter)}.`,
        link: "/parent/savings",
      });
    }
  }

  await maybeBadges(input.schoolId, input.studentId);
  return { transaction: result.transaction, duplicate: false as const };
}

export async function createBulkDeposits(input: {
  schoolId: number;
  collectorUserId: number;
  transactionDate: string;
  items: { studentId: number; amount: number }[];
  idempotencyKey?: string;
}) {
  const created = [];
  for (const [index, item] of input.items.entries()) {
    if (!item.amount || item.amount <= 0) continue;
    const res = await createDeposit({
      schoolId: input.schoolId,
      studentId: item.studentId,
      amount: item.amount,
      transactionDate: input.transactionDate,
      collectorUserId: input.collectorUserId,
      idempotencyKey: input.idempotencyKey ? `${input.idempotencyKey}:${item.studentId}:${index}` : undefined,
    });
    created.push(res.transaction);
  }
  await writeAudit({
    schoolId: input.schoolId,
    userId: input.collectorUserId,
    action: "create",
    entityType: "bulk_deposit",
    entityId: input.idempotencyKey ?? todayISO(),
    newValues: { count: created.length, total: created.reduce((s, t) => s + t.amount, 0) },
  });
  return created;
}

export async function createOpeningBalance(input: {
  schoolId: number;
  studentId: number;
  amount: number;
  userId: number;
  notes?: string;
}) {
  if (input.amount < 0) throw new FinanceError("Saldo awal tidak boleh negatif.");
  if (input.amount === 0) return null;
  return createLedgerTransaction({
    ...input,
    type: "opening_balance",
    direction: "credit",
    handoverStatus: "reconciled",
  });
}

async function createLedgerTransaction(input: {
  schoolId: number;
  studentId: number;
  amount: number;
  userId: number;
  type: string;
  direction: "credit" | "debit";
  notes?: string;
  handoverStatus?: string;
  originalTransactionId?: number;
}) {
  return prisma.$transaction(async (tx) => {
    const student = await tx.student.findFirst({
      where: { id: input.studentId, schoolId: input.schoolId },
      include: { account: true },
    });
    if (!student) throw new FinanceError("Siswa tidak ditemukan.");
    let account = student.account;
    if (!account) {
      account = await tx.savingsAccount.create({
        data: {
          schoolId: input.schoolId,
          studentId: student.id,
          accountNumber: `TS-${String((await tx.savingsAccount.count({ where: { schoolId: input.schoolId } })) + 1).padStart(6, "0")}`,
          balance: 0,
        },
      });
    }
    const balanceBefore = account.balance;
    const balanceAfter =
      input.direction === "credit" ? balanceBefore + input.amount : balanceBefore - input.amount;
    if (balanceAfter < 0) throw new FinanceError("Saldo tidak mencukupi.");
    const date = todayISO();
    const transaction = await tx.transaction.create({
      data: {
        uuid: uid("trx"),
        schoolId: input.schoolId,
        savingsAccountId: account.id,
        studentId: student.id,
        classId: student.classId,
        referenceNumber: await nextReference(input.schoolId, input.type, date),
        type: input.type,
        amount: input.amount,
        direction: input.direction,
        balanceBefore,
        balanceAfter,
        status: "completed",
        handoverStatus: input.handoverStatus ?? "pending",
        transactionDate: date,
        notes: input.notes,
        createdById: input.userId,
        originalTransactionId: input.originalTransactionId,
      },
    });
    await tx.savingsAccount.update({ where: { id: account.id }, data: { balance: balanceAfter } });
    await tx.ledgerEntry.create({
      data: {
        schoolId: input.schoolId,
        transactionId: transaction.id,
        accountId: account.id,
        direction: input.direction,
        amount: input.amount,
        balanceAfter,
      },
    });
    return transaction;
  });
}

export async function voidTransaction(input: {
  schoolId: number;
  transactionId: number;
  userId: number;
  reason: string;
}) {
  if (!input.reason?.trim()) throw new FinanceError("Alasan koreksi wajib diisi.");

  const original = await prisma.transaction.findFirst({
    where: { id: input.transactionId, schoolId: input.schoolId },
  });
  if (!original) throw new TenantError("Transaksi tidak ditemukan.");
  if (original.status === "voided") throw new FinanceError("Transaksi sudah dibatalkan.");
  if (original.type === "reversal") throw new FinanceError("Transaksi reversal tidak dapat dibatalkan.");

  const reversalDirection = original.direction === "credit" ? "debit" : "credit";
  const reversal = await createLedgerTransaction({
    schoolId: input.schoolId,
    studentId: original.studentId,
    amount: original.amount,
    userId: input.userId,
    type: "reversal",
    direction: reversalDirection,
    notes: `Koreksi ${original.referenceNumber}: ${input.reason}`,
    handoverStatus: "reconciled",
    originalTransactionId: original.id,
  });

  await prisma.transaction.update({
    where: { id: original.id },
    data: {
      status: "voided",
      voidedAt: new Date(),
      voidedById: input.userId,
      voidReason: input.reason,
    },
  });

  await writeAudit({
    schoolId: input.schoolId,
    userId: input.userId,
    action: "void",
    entityType: "transaction",
    entityId: original.id,
    oldValues: { status: original.status, reference: original.referenceNumber },
    newValues: { reversalId: reversal.id, reason: input.reason },
  });

  return reversal;
}

export { createLedgerTransaction };
