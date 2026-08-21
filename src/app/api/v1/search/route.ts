import { prisma } from "@/lib/prisma";
import { jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";

export async function GET(req: Request) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const q = new URL(req.url).searchParams.get("q")?.trim() || "";
  if (!q) return jsonOk([]);
  const students = await prisma.student.findMany({
    where: {
      schoolId,
      OR: [{ name: { contains: q } }, { nis: { contains: q } }, { nisn: { contains: q } }],
    },
    include: { class: true },
    take: 8,
  });
  const parents = await prisma.parent.findMany({
    where: { schoolId, OR: [{ name: { contains: q } }, { phone: { contains: q } }] },
    take: 5,
  });
  const teachers = await prisma.teacher.findMany({
    where: { schoolId, name: { contains: q } },
    take: 5,
  });
  const txs = await prisma.transaction.findMany({
    where: { schoolId, referenceNumber: { contains: q } },
    include: { student: true },
    take: 5,
  });
  const items = [
    ...students.map((s) => ({ href: `/students/${s.id}`, title: s.name, subtitle: `Siswa ${s.nis} · ${s.class?.name}` })),
    ...parents.map((p) => ({ href: "/parents", title: p.name, subtitle: `Orang tua ${p.phone}` })),
    ...teachers.map((t) => ({ href: "/teachers", title: t.name, subtitle: "Guru" })),
    ...txs.map((t) => ({ href: `/students/${t.studentId}/savings-book`, title: t.referenceNumber, subtitle: t.student.name })),
  ];
  return jsonOk(items);
}
