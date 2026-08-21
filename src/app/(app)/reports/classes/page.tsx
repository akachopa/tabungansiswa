import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah, todayISO } from "@/lib/format";
import { Button, PageHeader, Table, Td, Th } from "@/components/ui";

export default async function ClassReportPage() {
  const session = await requireSchoolPage();
  const month = todayISO().slice(0, 7);
  const classes = await prisma.schoolClass.findMany({
    where: { schoolId: session.schoolId! },
    include: {
      students: {
        include: {
          account: true,
          transactions: { where: { transactionDate: { startsWith: month }, status: "completed" } },
        },
      },
    },
  });
  return (
    <div>
      <PageHeader title="Laporan Per Kelas" subtitle={`Periode ${month}`} actions={<Button href="/api/v1/reports/classes?format=csv" variant="secondary">Export CSV</Button>} />
      <Table>
        <thead><tr><Th>Kelas</Th><Th>Jumlah siswa</Th><Th>Total saldo</Th><Th>Setoran periode</Th><Th>Penarikan periode</Th></tr></thead>
        <tbody>
          {classes.map((c) => {
            const dep = c.students.flatMap((s) => s.transactions).filter((t) => t.type === "deposit").reduce((a, t) => a + t.amount, 0);
            const wdr = c.students.flatMap((s) => s.transactions).filter((t) => t.type === "withdrawal").reduce((a, t) => a + t.amount, 0);
            return (
              <tr key={c.id}>
                <Td>{c.name}</Td>
                <Td>{c.students.length}</Td>
                <Td>{formatRupiah(c.students.reduce((s, st) => s + (st.account?.balance ?? 0), 0))}</Td>
                <Td>{formatRupiah(dep)}</Td>
                <Td>{formatRupiah(wdr)}</Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}
