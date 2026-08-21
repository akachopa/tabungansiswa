import { prisma } from "@/lib/prisma";
import { jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";

export async function GET() {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  return jsonOk(await prisma.reconciliation.findMany({ where: { schoolId }, include: { teacher: true, class: true } }));
}
