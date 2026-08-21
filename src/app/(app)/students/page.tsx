import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Badge, Button, PageHeader, Table, Td, Th } from "@/components/ui";

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; class?: string }>;
}) {
  const session = await requireSchoolPage();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const classId = typeof sp.class === "string" ? Number(sp.class) : undefined;
  const schoolId = session.schoolId!;
  const classes = await prisma.schoolClass.findMany({ where: { schoolId }, orderBy: { name: "asc" } });
  const students = await prisma.student.findMany({
    where: {
      schoolId,
      ...(classId ? { classId } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { nis: { contains: q } },
              { nisn: { contains: q } },
            ],
          }
        : {}),
    },
    include: { class: true, account: true },
    orderBy: { name: "asc" },
    take: 200,
  });

  return (
    <div>
      <PageHeader
        title="Siswa"
        subtitle={`${students.length} data ditampilkan`}
        actions={
          <>
            <Button href="/students/new" variant="secondary">+ Siswa</Button>
            <Button href="/students/import" variant="secondary">Import</Button>
            <Button href="/deposits/create">+ Setoran</Button>
          </>
        }
      />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Cari nama / NIS / NISN" className="min-h-11 min-w-56 rounded-xl border border-teal-200 px-3" />
        <select name="class" defaultValue={classId || ""} className="min-h-11 rounded-xl border border-teal-200 px-3">
          <option value="">Semua kelas</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <Button type="submit" variant="secondary">Filter</Button>
      </form>
      <Table>
        <thead>
          <tr>
            <Th>NIS</Th><Th>Nama</Th><Th>Kelas</Th><Th>JK</Th><Th>Saldo</Th><Th>Status</Th><Th></Th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <Td>{s.nis}</Td>
              <Td className="font-medium"><Link href={`/students/${s.id}`}>{s.name}</Link></Td>
              <Td>{s.class?.name}</Td>
              <Td>{s.gender}</Td>
              <Td>{formatRupiah(s.account?.balance ?? 0)}</Td>
              <Td>{s.status === "active" ? <Badge tone="green">Aktif</Badge> : <Badge tone="slate">{s.status}</Badge>}</Td>
              <Td>
                <Link className="text-primary" href={`/students/${s.id}/savings-book`}>Buku</Link>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
