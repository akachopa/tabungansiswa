import { prisma } from "@/lib/prisma";
import { jsonFail, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";
import { submitHandover } from "@/services/reconciliation";

export async function GET() {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  return jsonOk(await prisma.reconciliation.findMany({ where: { schoolId }, orderBy: { createdAt: "desc" } }));
}

export async function POST(req: Request) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const b = await req.json().catch(() => ({}));
  try {
    const rec = await submitHandover({
      schoolId,
      userId: session.userId,
      classId: b.classId,
      notes: b.notes,
    });
    return jsonOk(rec, "Handover submitted");
  } catch (e) {
    return jsonFail(e instanceof Error ? e.message : "Error", 422);
  }
}
