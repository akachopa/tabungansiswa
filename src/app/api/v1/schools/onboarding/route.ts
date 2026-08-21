import { prisma } from "@/lib/prisma";
import { jsonFail, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";

export async function GET() {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const school = await prisma.school.findUnique({ where: { id: schoolId }, include: { settings: true } });
  return jsonOk(school);
}

export async function POST() {
  return jsonFail("Gunakan wizard onboarding di /onboarding", 400);
}
