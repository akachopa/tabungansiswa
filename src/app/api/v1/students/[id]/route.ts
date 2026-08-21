import { prisma } from "@/lib/prisma";
import { jsonFail, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const { id } = await params;
  const student = await prisma.student.findFirst({
    where: { id: Number(id), schoolId },
    include: { account: true, class: true },
  });
  if (!student) return jsonFail("Data tidak ditemukan.", 404);
  return jsonOk(student);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const { id } = await params;
  const existing = await prisma.student.findFirst({ where: { id: Number(id), schoolId } });
  if (!existing) return jsonFail("Data tidak ditemukan.", 404);
  const b = await req.json();
  const student = await prisma.student.update({
    where: { id: existing.id },
    data: { name: b.name ?? existing.name, nis: b.nis, status: b.status },
  });
  return jsonOk(student);
}
