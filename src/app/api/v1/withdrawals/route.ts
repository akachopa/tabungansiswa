import { prisma } from "@/lib/prisma";
import { jsonFail, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";
import { requestWithdrawal } from "@/services/withdrawal";

export async function GET() {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const data = await prisma.withdrawal.findMany({
    where: { schoolId },
    include: { student: true },
    orderBy: { createdAt: "desc" },
  });
  return jsonOk(data);
}

export async function POST(req: Request) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const b = await req.json();
  try {
    const w = await requestWithdrawal({
      schoolId,
      studentId: Number(b.studentId),
      amount: Number(b.amount),
      reason: b.reason,
      requestedById: session.userId,
    });
    return jsonOk(w, "Withdrawal requested");
  } catch (e) {
    return jsonFail(e instanceof Error ? e.message : "Error", 422);
  }
}
