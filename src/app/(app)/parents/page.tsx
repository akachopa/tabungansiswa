import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionSaveParent } from "@/app/actions";
import { Button, Card, Field, PageHeader, Table, Td, Th, inputClass, asFormAction} from "@/components/ui";

export default async function ParentsPage() {
  const session = await requireSchoolPage();
  const parents = await prisma.parent.findMany({
    where: { schoolId: session.schoolId! },
    include: { children: { include: { student: true } } },
  });
  return (
    <div>
      <PageHeader title="Orang Tua" subtitle="Satu orang tua dapat memiliki lebih dari satu anak." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Table>
            <thead><tr><Th>Nama</Th><Th>Kontak</Th><Th>Anak</Th></tr></thead>
            <tbody>
              {parents.map((p) => (
                <tr key={p.id}>
                  <Td>{p.name}</Td>
                  <Td>{p.phone}<div className="text-xs">{p.email}</div></Td>
                  <Td>{p.children.map((c) => c.student.name).join(", ")}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        <Card>
          <h2 className="font-semibold">Tambah orang tua</h2>
          <form action={asFormAction(actionSaveParent)} className="mt-3 space-y-3">
            <Field label="Nama"><input className={inputClass} name="name" required /></Field>
            <Field label="Telepon"><input className={inputClass} name="phone" /></Field>
            <Field label="Email"><input className={inputClass} name="email" /></Field>
            <Field label="Alamat"><input className={inputClass} name="address" /></Field>
            <Button type="submit">Simpan</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
