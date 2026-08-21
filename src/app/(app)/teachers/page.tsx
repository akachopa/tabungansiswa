import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionSaveTeacher } from "@/app/actions";
import { Button, Card, Field, PageHeader, Table, Td, Th, inputClass, asFormAction} from "@/components/ui";

export default async function TeachersPage() {
  const session = await requireSchoolPage();
  const teachers = await prisma.teacher.findMany({
    where: { schoolId: session.schoolId! },
    include: { user: true, classes: true },
  });
  return (
    <div>
      <PageHeader title="Guru" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Table>
            <thead><tr><Th>Nama</Th><Th>NIP</Th><Th>Kontak</Th><Th>Kelas</Th></tr></thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t.id}>
                  <Td>{t.name}</Td>
                  <Td>{t.nip}</Td>
                  <Td>{t.phone}<div className="text-xs text-muted">{t.email}</div></Td>
                  <Td>{t.classes.map((c) => c.name).join(", ")}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        <Card>
          <h2 className="font-semibold">Tambah guru</h2>
          <form action={asFormAction(actionSaveTeacher)} className="mt-3 space-y-3">
            <Field label="Nama"><input className={inputClass} name="name" required /></Field>
            <Field label="NIP"><input className={inputClass} name="nip" /></Field>
            <Field label="Telepon"><input className={inputClass} name="phone" /></Field>
            <Field label="Email"><input className={inputClass} name="email" /></Field>
            <Button type="submit">Simpan</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
