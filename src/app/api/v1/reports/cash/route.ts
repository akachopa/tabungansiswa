import { prisma } from "@/lib/prisma";
import { jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";

export async function GET() {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  return jsonOk(await prisma.dailyClosing.findMany({ where: { schoolId }, orderBy: { closingDate: "desc" } }));
}
