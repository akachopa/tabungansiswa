import { prisma } from "./prisma";
import { todayISO } from "./format";

const PREFIX: Record<string, string> = {
  deposit: "DEP",
  withdrawal: "WDR",
  adjustment: "ADJ",
  reversal: "REV",
  opening_balance: "OPN",
  reconciliation: "REC",
};

export async function nextReference(schoolId: number, type: string, date = todayISO()) {
  const prefix = PREFIX[type] ?? "TRX";
  const compact = date.replaceAll("-", "");
  const like = `${prefix}-${compact}-`;
  const last = await prisma.transaction.findFirst({
    where: { schoolId, referenceNumber: { startsWith: like } },
    orderBy: { referenceNumber: "desc" },
  });
  let seq = 1;
  if (last) {
    const n = parseInt(last.referenceNumber.split("-").pop() || "0", 10);
    if (!Number.isNaN(n)) seq = n + 1;
  }
  return `${like}${String(seq).padStart(6, "0")}`;
}

export async function nextReconciliationRef(schoolId: number, date = todayISO()) {
  const compact = date.replaceAll("-", "");
  const like = `REC-${compact}-`;
  const last = await prisma.reconciliation.findFirst({
    where: { schoolId, referenceNumber: { startsWith: like } },
    orderBy: { referenceNumber: "desc" },
  });
  let seq = 1;
  if (last) {
    const n = parseInt(last.referenceNumber.split("-").pop() || "0", 10);
    if (!Number.isNaN(n)) seq = n + 1;
  }
  return `${like}${String(seq).padStart(6, "0")}`;
}

export async function nextAccountNumber(schoolId: number) {
  const count = await prisma.savingsAccount.count({ where: { schoolId } });
  return `TS-${String(count + 1).padStart(6, "0")}`;
}
