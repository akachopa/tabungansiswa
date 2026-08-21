import { jsonFail, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";
import { receiveHandover } from "@/services/reconciliation";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const { id } = await params;
  const b = await req.json();
  try {
    const rec = await receiveHandover({
      schoolId,
      reconciliationId: Number(id),
      userId: session.userId,
      receivedAmount: Number(b.receivedAmount),
      reason: b.reason,
    });
    return jsonOk(rec);
  } catch (e) {
    return jsonFail(e instanceof Error ? e.message : "Error", 422);
  }
}
