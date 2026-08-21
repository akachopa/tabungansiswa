import { prisma } from "@/lib/prisma";
import { jsonFail, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";
import { createStudentWithAccount } from "@/services/school";

export async function GET() {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  try {
    const schoolId = requireSchoolId(session);
    const students = await prisma.student.findMany({
      where: { schoolId },
      include: { class: true, account: true },
      take: 200,
    });
    return jsonOk(students);
  } catch (e) {
    return jsonFail(e instanceof Error ? e.message : "Error", 403);
  }
}

export async function POST(req: Request) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const b = await req.json();
  const student = await createStudentWithAccount({
    schoolId,
    name: b.name,
    nis: b.nis,
    nisn: b.nisn,
    gender: b.gender,
    classId: b.classId,
    parentName: b.parentName,
    parentPhone: b.parentPhone,
  });
  return jsonOk(student, "Student created", 201);
}
