import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Button, PageHeader, Table, Td, Th } from "@/components/ui";

export default async function TransactionReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; type?: string }>;
}) {
  const session = await requireSchoolPage();
  const sp = await searchParams;
  const txs = await prisma.transaction.findMany({
    where: {
      schoolId: session.schoolId!,
      ...(sp.type ? { type: sp.type } : {}),
      ...(sp.from || sp.to
        ? { transactionDate: { gte: sp.from || "2000-01-01", lte: sp.to || "2100-12-31" } }
        : {}),
    },
    include: { student: { include: { class: true } }, createdBy: true },
    orderBy: { transactionDate: "desc" },
    take: 300,
  });
  return (
    <div>
      <PageHeader title="Laporan Transaksi" actions={<Button href="/api/v1/reports/transactions?format=csv" variant="secondary">Export CSV</Button>} />
      <form className="mb-4 flex flex-wrap gap-2">
        <input type="date" name="from" defaultValue={sp.from} className="min-h-11 rounded-xl border px-3" />
        <input type="date" name="to" defaultValue={sp.to} className="min-h-11 rounded-xl border px-3" />
        <select name="type" defaultValue={sp.type || ""} className="min-h-11 rounded-xl border px-3">
          <option value="">Semua</option>
          <option value="deposit">Setoran</option>
          <option value="withdrawal">Penarikan</option>
          <option value="reversal">Reversal</option>
        </select>
        <Button type="submit" variant="secondary">Filter</Button>
      </form>
      <Table>
        <thead><tr><Th>Tanggal</Th><Th>Ref</Th><Th>Siswa</Th><Th>Kelas</Th><Th>Jenis</Th><Th>Nominal</Th><Th>Petugas</Th><Th>Status</Th></tr></thead>
        <tbody>
          {txs.map((t) => (
            <tr key={t.id}>
              <Td>{t.transactionDate}</Td>
              <Td>{t.referenceNumber}</Td>
              <Td>{t.student.name}</Td>
              <Td>{t.student.class?.name}</Td>
              <Td>{t.type}</Td>
              <Td>{formatRupiah(t.amount)}</Td>
              <Td>{t.createdBy?.name}</Td>
              <Td>{t.status}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
