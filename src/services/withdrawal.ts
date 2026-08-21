import { prisma } from "@/lib/prisma";
import { writeAudit, notify } from "@/lib/audit";
import { formatRupiah } from "@/lib/format";
import { TenantError } from "@/lib/tenant";
import { FinanceError, createLedgerTransaction } from "./finance";

export async function requestWithdrawal(input: {
  schoolId: number;
  studentId: number;
  amount: number;
  reason?: string;
  requestedById: number;
}) {
  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    throw new FinanceError("Nominal penarikan harus lebih dari 0.");
  }
  const settings = await prisma.schoolSetting.findUnique({ where: { schoolId: input.schoolId } });
  if (settings && !settings.allowWithdrawal) {
    throw new FinanceError("Penarikan sedang dinonaktifkan oleh sekolah.");
  }
  const student = await prisma.student.findFirst({
    where: { id: input.studentId, schoolId: input.schoolId },
    include: { account: true },
  });
  if (!student?.account) throw new TenantError("Siswa tidak ditemukan.");
  if (input.amount > student.account.balance) {
    throw new FinanceError("Nominal melebihi saldo tabungan.");
  }

  const withdrawal = await prisma.withdrawal.create({
    data: {
      schoolId: input.schoolId,
      studentId: input.studentId,
      amount: input.amount,
      reason: input.reason,
      requestedById: input.requestedById,
      status: settings?.withdrawalApproval === false ? "approved" : "requested",
      approvedAt: settings?.withdrawalApproval === false ? new Date() : null,
    },
  });

  await writeAudit({
    schoolId: input.schoolId,
    userId: input.requestedById,
    action: "create",
    entityType: "withdrawal",
    entityId: withdrawal.id,
    newValues: { amount: input.amount, studentId: input.studentId },
  });

  return withdrawal;
}

export async function decideWithdrawal(input: {
  schoolId: number;
  withdrawalId: number;
  userId: number;
  decision: "approved" | "rejected";
  notes?: string;
}) {
  const withdrawal = await prisma.withdrawal.findFirst({
    where: { id: input.withdrawalId, schoolId: input.schoolId },
    include: { student: { include: { parents: { include: { parent: true } } } } },
  });
  if (!withdrawal) throw new TenantError("Penarikan tidak ditemukan.");
  if (withdrawal.status !== "requested") {
    throw new FinanceError("Penarikan ini sudah diproses.");
  }

  const updated = await prisma.withdrawal.update({
    where: { id: withdrawal.id },
    data: {
      status: input.decision,
      approvedById: input.userId,
      approvedAt: new Date(),
      notes: input.notes,
    },
  });

  await writeAudit({
    schoolId: input.schoolId,
    userId: input.userId,
    action: input.decision === "approved" ? "approve" : "reject",
    entityType: "withdrawal",
    entityId: withdrawal.id,
  });

  for (const link of withdrawal.student.parents) {
    if (link.parent.userId) {
      await notify({
        schoolId: input.schoolId,
        userId: link.parent.userId,
        category: "penarikan",
        title: input.decision === "approved" ? "Penarikan disetujui" : "Penarikan ditolak",
        body:
          input.decision === "approved"
            ? `Permintaan penarikan ${formatRupiah(withdrawal.amount)} untuk ${withdrawal.student.name} telah disetujui.`
            : `Permintaan penarikan ${formatRupiah(withdrawal.amount)} untuk ${withdrawal.student.name} ditolak.`,
        link: "/parent",
      });
    }
  }

  return updated;
}

export async function payWithdrawal(input: {
  schoolId: number;
  withdrawalId: number;
  userId: number;
}) {
  const withdrawal = await prisma.withdrawal.findFirst({
    where: { id: input.withdrawalId, schoolId: input.schoolId },
  });
  if (!withdrawal) throw new TenantError("Penarikan tidak ditemukan.");
  if (!["approved", "requested"].includes(withdrawal.status)) {
    throw new FinanceError("Penarikan tidak dapat dibayarkan.");
  }
  if (withdrawal.status === "paid") throw new FinanceError("Penarikan sudah dibayar.");

  const tx = await createLedgerTransaction({
    schoolId: input.schoolId,
    studentId: withdrawal.studentId,
    amount: withdrawal.amount,
    userId: input.userId,
    type: "withdrawal",
    direction: "debit",
    notes: withdrawal.reason ?? "Penarikan tabungan",
    handoverStatus: "reconciled",
  });

  const updated = await prisma.withdrawal.update({
    where: { id: withdrawal.id },
    data: {
      status: "paid",
      paidById: input.userId,
      paidAt: new Date(),
      transactionId: tx.id,
    },
  });

  await writeAudit({
    schoolId: input.schoolId,
    userId: input.userId,
    action: "pay",
    entityType: "withdrawal",
    entityId: withdrawal.id,
    newValues: { transactionId: tx.id },
  });

  return updated;
}

export async function cancelWithdrawal(input: {
  schoolId: number;
  withdrawalId: number;
  userId: number;
}) {
  const withdrawal = await prisma.withdrawal.findFirst({
    where: { id: input.withdrawalId, schoolId: input.schoolId },
  });
  if (!withdrawal) throw new TenantError("Penarikan tidak ditemukan.");
  if (withdrawal.status === "paid") throw new FinanceError("Penarikan yang sudah dibayar tidak dapat dibatalkan.");
  return prisma.withdrawal.update({
    where: { id: withdrawal.id },
    data: { status: "cancelled" },
  });
}
