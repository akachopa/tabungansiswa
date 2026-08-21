import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Button, PageHeader, Table, Td, Th } from "@/components/ui";

export default async function BalanceReportPage() {
  const session = await requireSchoolPage();
  const students = await prisma.student.findMany({
    where: { schoolId: session.schoolId! },
    include: {
      class: true,
      account: true,
      transactions: { where: { status: "completed" } },
    },
    orderBy: { name: "asc" },
  });
  return (
    <div>
      <PageHeader title="Laporan Saldo Siswa" actions={<Button href="/api/v1/reports/balances?format=csv" variant="secondary">Export CSV</Button>} />
      <Table>
        <thead><tr><Th>NIS</Th><Th>Nama</Th><Th>Kelas</Th><Th>Total Setoran</Th><Th>Total Penarikan</Th><Th>Saldo</Th></tr></thead>
        <tbody>
          {students.map((s) => {
            const dep = s.transactions.filter((t) => t.type === "deposit").reduce((a, t) => a + t.amount, 0);
            const wdr = s.transactions.filter((t) => t.type === "withdrawal").reduce((a, t) => a + t.amount, 0);
            return (
              <tr key={s.id}>
                <Td>{s.nis}</Td>
                <Td>{s.name}</Td>
                <Td>{s.class?.name}</Td>
                <Td>{formatRupiah(dep)}</Td>
                <Td>{formatRupiah(wdr)}</Td>
                <Td className="font-semibold">{formatRupiah(s.account?.balance ?? 0)}</Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}
