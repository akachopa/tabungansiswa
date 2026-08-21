import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionClosing } from "@/app/actions";
import { formatRupiah, todayISO } from "@/lib/format";
import { Button, Card, Field, PageHeader, Table, Td, Th, inputClass, asFormAction} from "@/components/ui";

export default async function ClosingPage() {
  const session = await requireSchoolPage();
  const items = await prisma.dailyClosing.findMany({
    where: { schoolId: session.schoolId! },
    include: { officer: true },
    orderBy: { closingDate: "desc" },
  });
  return (
    <div>
      <PageHeader title="Closing Harian" subtitle="Closing tidak mengubah histori transaksi." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Table>
            <thead>
              <tr>
                <Th>Tanggal</Th><Th>Opening</Th><Th>Setoran</Th><Th>Penarikan</Th><Th>Expected</Th><Th>Aktual</Th><Th>Selisih</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <Td>{c.closingDate}</Td>
                  <Td>{formatRupiah(c.openingBalance)}</Td>
                  <Td>{formatRupiah(c.depositAmount)}</Td>
                  <Td>{formatRupiah(c.withdrawalAmount)}</Td>
                  <Td>{formatRupiah(c.expectedCash)}</Td>
                  <Td>{formatRupiah(c.actualCash)}</Td>
                  <Td>{formatRupiah(c.difference)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        <Card>
          <h2 className="font-semibold">Tutup hari</h2>
          <form action={asFormAction(actionClosing)} className="mt-3 space-y-3">
            <Field label="Tanggal"><input className={inputClass} type="date" name="closing_date" defaultValue={todayISO()} /></Field>
            <Field label="Kas aktual"><input className={inputClass} name="actual_cash" required /></Field>
            <Field label="Catatan"><input className={inputClass} name="notes" /></Field>
            <Button type="submit">Simpan closing</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
