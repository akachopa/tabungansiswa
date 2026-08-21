import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionSaveYear } from "@/app/actions";
import { Badge, Button, Card, Field, PageHeader, Table, Td, Th, inputClass, asFormAction} from "@/components/ui";

export default async function AcademicYearsPage() {
  const session = await requireSchoolPage();
  const years = await prisma.academicYear.findMany({
    where: { schoolId: session.schoolId! },
    orderBy: { startDate: "desc" },
  });
  return (
    <div>
      <PageHeader title="Tahun Ajaran" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-0">
          <Table>
            <thead><tr><Th>Nama</Th><Th>Semester</Th><Th>Periode</Th><Th>Status</Th></tr></thead>
            <tbody>
              {years.map((y) => (
                <tr key={y.id}>
                  <Td>{y.name}</Td>
                  <Td>{y.semester}</Td>
                  <Td>{y.startDate} — {y.endDate}</Td>
                  <Td>{y.isActive ? <Badge>Aktif</Badge> : <Badge tone="slate">Nonaktif</Badge>}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
        <Card>
          <h2 className="font-semibold">Tambah tahun ajaran</h2>
          <form action={asFormAction(actionSaveYear)} className="mt-3 space-y-3">
            <Field label="Nama"><input className={inputClass} name="name" required placeholder="2026/2027" /></Field>
            <Field label="Semester"><input className={inputClass} type="number" name="semester" defaultValue={1} /></Field>
            <Field label="Mulai"><input className={inputClass} type="date" name="start_date" required /></Field>
            <Field label="Selesai"><input className={inputClass} type="date" name="end_date" required /></Field>
            <label className="flex gap-2 text-sm"><input type="checkbox" name="is_active" /> Jadikan aktif</label>
            <Button type="submit">Simpan</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
