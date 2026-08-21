import { NextRequest } from "next/server";
import { jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";
import { createBulkDeposits } from "@/services/finance";

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const b = await req.json();
  const created = await createBulkDeposits({
    schoolId,
    collectorUserId: session.userId,
    transactionDate: b.transactionDate,
    items: b.items || [],
    idempotencyKey: req.headers.get("Idempotency-Key") || b.idempotencyKey,
  });
  return jsonOk(created, "Bulk deposit created");
}
