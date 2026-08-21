import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionSaveClass } from "@/app/actions";
import { Button, Card, Field, PageHeader, Table, Td, Th, inputClass, asFormAction} from "@/components/ui";

export default async function ClassesPage() {
  const session = await requireSchoolPage();
  const schoolId = session.schoolId!;
  const [classes, teachers] = await Promise.all([
    prisma.schoolClass.findMany({
      where: { schoolId },
      include: { academicYear: true, homeroomTeacher: true, _count: { select: { students: true } } },
      orderBy: [{ grade: "asc" }, { name: "asc" }],
    }),
    prisma.teacher.findMany({ where: { schoolId } }),
  ]);
  return (
    <div>
      <PageHeader title="Kelas" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Table>
            <thead><tr><Th>Kelas</Th><Th>Tingkat</Th><Th>Wali</Th><Th>Siswa</Th><Th>Tahun</Th></tr></thead>
            <tbody>
              {classes.map((c) => (
                <tr key={c.id}>
                  <Td className="font-medium">{c.name}</Td>
                  <Td>{c.grade}</Td>
                  <Td>{c.homeroomTeacher?.name ?? "-"}</Td>
                  <Td>{c._count.students}</Td>
                  <Td>{c.academicYear.name}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        <Card>
          <h2 className="font-semibold">Tambah kelas</h2>
          <form action={asFormAction(actionSaveClass)} className="mt-3 space-y-3">
            <Field label="Nama"><input className={inputClass} name="name" required placeholder="4A" /></Field>
            <Field label="Tingkat"><input className={inputClass} type="number" name="grade" defaultValue={1} /></Field>
            <Field label="Wali kelas">
              <select className={inputClass} name="teacher_id">
                <option value="">-</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </Field>
            <Button type="submit">Simpan</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
