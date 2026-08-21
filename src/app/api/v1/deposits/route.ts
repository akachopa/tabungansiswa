import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonFail, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";
import { createDeposit, FinanceError } from "@/services/finance";

export async function GET() {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const data = await prisma.transaction.findMany({
    where: { schoolId, type: "deposit" },
    include: { student: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return jsonOk(data);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const b = await req.json().catch(() => ({}));
  const idem = req.headers.get("Idempotency-Key") || b.idempotencyKey;
  try {
    const result = await createDeposit({
      schoolId,
      studentId: Number(b.studentId),
      amount: Number(b.amount),
      transactionDate: b.transactionDate,
      paymentMethod: b.paymentMethod,
      notes: b.notes,
      collectorUserId: session.userId,
      idempotencyKey: idem,
    });
    return jsonOk(result.transaction, result.duplicate ? "Idempotent replay" : "Deposit created successfully");
  } catch (e) {
    if (e instanceof FinanceError) {
      return jsonFail("Validation failed", 422, { amount: [e.message] });
    }
    return jsonFail(e instanceof Error ? e.message : "Error", 400);
  }
}
