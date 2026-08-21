import { prisma } from "@/lib/prisma";
import { writeAudit } from "@/lib/audit";
import { nextReconciliationRef } from "@/lib/reference";
import { todayISO } from "@/lib/format";
import { TenantError } from "@/lib/tenant";
import { FinanceError } from "./finance";

export async function submitHandover(input: {
  schoolId: number;
  userId: number;
  teacherId?: number | null;
  classId?: number | null;
  transactionIds?: number[];
  notes?: string;
}) {
  const where = {
    schoolId: input.schoolId,
    type: "deposit",
    status: "completed",
    handoverStatus: "pending",
    ...(input.classId ? { classId: input.classId } : {}),
    ...(input.transactionIds?.length ? { id: { in: input.transactionIds } } : {}),
  };

  const items = await prisma.transaction.findMany({ where });
  if (!items.length) throw new FinanceError("Tidak ada setoran yang menunggu penyerahan.");

  const date = todayISO();
  const systemAmount = items.reduce((s, t) => s + t.amount, 0);
  const rec = await prisma.reconciliation.create({
    data: {
      schoolId: input.schoolId,
      teacherId: input.teacherId ?? null,
      classId: input.classId ?? null,
      referenceNumber: await nextReconciliationRef(input.schoolId, date),
      transactionCount: items.length,
      systemAmount,
      status: "waiting_handover",
      notes: input.notes,
      handoverDate: date,
      handoverById: input.userId,
    },
  });

  await prisma.transaction.updateMany({
    where: { id: { in: items.map((i) => i.id) } },
    data: { handoverStatus: "waiting_handover", reconciliationId: rec.id },
  });

  await writeAudit({
    schoolId: input.schoolId,
    userId: input.userId,
    action: "handover",
    entityType: "reconciliation",
    entityId: rec.id,
    newValues: { systemAmount, count: items.length },
  });

  return rec;
}

export async function receiveHandover(input: {
  schoolId: number;
  reconciliationId: number;
  userId: number;
  receivedAmount: number;
  reason?: string;
}) {
  const rec = await prisma.reconciliation.findFirst({
    where: { id: input.reconciliationId, schoolId: input.schoolId },
  });
  if (!rec) throw new TenantError("Rekonsiliasi tidak ditemukan.");
  if (rec.status !== "waiting_handover") {
    throw new FinanceError("Rekonsiliasi ini sudah diproses.");
  }

  const difference = input.receivedAmount - rec.systemAmount;
  if (difference !== 0 && !input.reason?.trim()) {
    throw new FinanceError("Alasan wajib diisi jika ada selisih kas.");
  }

  const status = difference === 0 ? "reconciled" : "discrepancy";
  const updated = await prisma.reconciliation.update({
    where: { id: rec.id },
    data: {
      receivedAmount: input.receivedAmount,
      difference,
      receivedById: input.userId,
      receivedAt: new Date(),
      status,
      reason: input.reason,
    },
  });

  await prisma.transaction.updateMany({
    where: { reconciliationId: rec.id },
    data: { handoverStatus: status === "reconciled" ? "reconciled" : "discrepancy" },
  });

  await writeAudit({
    schoolId: input.schoolId,
    userId: input.userId,
    action: "reconcile",
    entityType: "reconciliation",
    entityId: rec.id,
    newValues: { receivedAmount: input.receivedAmount, difference, status },
  });

  return updated;
}

export async function createClosing(input: {
  schoolId: number;
  userId: number;
  closingDate: string;
  classId?: number | null;
  actualCash: number;
  notes?: string;
}) {
  const date = input.closingDate;
  const txWhere = {
    schoolId: input.schoolId,
    transactionDate: date,
    status: "completed",
    ...(input.classId ? { classId: input.classId } : {}),
  };

  const txs = await prisma.transaction.findMany({ where: txWhere });
  const depositAmount = txs
    .filter((t) => t.type === "deposit" || t.type === "opening_balance" || (t.type === "reversal" && t.direction === "credit"))
    .reduce((s, t) => s + t.amount, 0);
  const withdrawalAmount = txs
    .filter((t) => t.type === "withdrawal" || (t.type === "reversal" && t.direction === "debit"))
    .reduce((s, t) => s + t.amount, 0);
  const adjustmentAmount = txs.filter((t) => t.type === "adjustment").reduce((s, t) => s + (t.direction === "credit" ? t.amount : -t.amount), 0);

  const previous = await prisma.dailyClosing.findFirst({
    where: {
      schoolId: input.schoolId,
      classId: input.classId ?? null,
      closingDate: { lt: date },
    },
    orderBy: { closingDate: "desc" },
  });
  const openingBalance = previous?.closingBalance ?? 0;
  const expectedCash = openingBalance + depositAmount - withdrawalAmount + adjustmentAmount;
  const difference = input.actualCash - expectedCash;

  const closing = await prisma.dailyClosing.create({
    data: {
      schoolId: input.schoolId,
      classId: input.classId ?? null,
      closingDate: date,
      officerUserId: input.userId,
      openingBalance,
      depositAmount,
      withdrawalAmount,
      adjustmentAmount,
      expectedCash,
      actualCash: input.actualCash,
      difference,
      closingBalance: input.actualCash,
      notes: input.notes,
    },
  });

  await writeAudit({
    schoolId: input.schoolId,
    userId: input.userId,
    action: "create",
    entityType: "closing",
    entityId: closing.id,
    newValues: { expectedCash, actualCash: input.actualCash, difference },
  });

  return closing;
}
