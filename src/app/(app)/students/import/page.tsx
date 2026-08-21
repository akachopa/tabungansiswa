import { requireSchoolPage } from "@/lib/guard";
import { Card, PageHeader } from "@/components/ui";
import { ImportForm } from "@/components/client-forms";

export default async function ImportPage() {
  await requireSchoolPage();
  return (
    <div className="max-w-2xl">
      <PageHeader title="Import Siswa" subtitle="CSV dengan preview, validasi, dan saldo awal sebagai transaksi opening balance." />
      <Card>
        <p className="mb-4 text-sm text-muted">Template: NIS, NISN, Nama, JK, Kelas, Orang Tua, WhatsApp, Saldo Awal</p>
        <ImportForm />
      </Card>
    </div>
  );
}
