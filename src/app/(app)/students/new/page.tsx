import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionSaveStudent } from "@/app/actions";
import { Button, Card, Field, PageHeader, inputClass, asFormAction} from "@/components/ui";

export default async function NewStudentPage() {
  const session = await requireSchoolPage();
  const classes = await prisma.schoolClass.findMany({ where: { schoolId: session.schoolId! } });
  return (
    <div className="max-w-xl">
      <PageHeader title="Tambah Siswa" />
      <Card>
        <form action={asFormAction(actionSaveStudent)} className="space-y-3">
          <Field label="Nama"><input className={inputClass} name="name" required /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="NIS"><input className={inputClass} name="nis" /></Field>
            <Field label="NISN"><input className={inputClass} name="nisn" /></Field>
          </div>
          <Field label="Jenis kelamin">
            <select className={inputClass} name="gender"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
          </Field>
          <Field label="Kelas">
            <select className={inputClass} name="class_id">
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Nama orang tua"><input className={inputClass} name="parent_name" /></Field>
          <Field label="WhatsApp orang tua"><input className={inputClass} name="parent_phone" /></Field>
          <Field label="Email orang tua"><input className={inputClass} name="parent_email" type="email" /></Field>
          <Field label="Saldo awal (opsional)" hint="Akan tercatat sebagai transaksi opening balance">
            <input className={inputClass} name="opening_balance" />
          </Field>
          <Button type="submit">Simpan</Button>
        </form>
      </Card>
    </div>
  );
}
