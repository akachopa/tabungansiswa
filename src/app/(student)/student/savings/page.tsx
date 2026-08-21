import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Card, Table, Td, Th } from "@/components/ui";

export default async function StudentSavings() {
  const session = await requirePage({ roles: ["student", "school_admin"] });
  const student = await prisma.student.findFirst({
    where: { userId: session.userId },
    include: { account: true, transactions: { orderBy: { transactionDate: "desc" }, take: 30 } },
  });
  return (
    <div>
      <h1 className="text-xl font-bold">Buku Tabungan</h1>
      <Card className="my-4">
        <p className="text-sm text-muted">Saldo</p>
        <p className="text-3xl font-bold">{formatRupiah(student?.account?.balance ?? 0)}</p>
      </Card>
      <Table>
        <thead><tr><Th>Tanggal</Th><Th>Ref</Th><Th>Masuk</Th><Th>Keluar</Th><Th>Saldo</Th></tr></thead>
        <tbody>
          {student?.transactions.map((t) => (
            <tr key={t.id}>
              <Td>{t.transactionDate}</Td>
              <Td>{t.referenceNumber}</Td>
              <Td>{t.direction === "credit" ? formatRupiah(t.amount) : "-"}</Td>
              <Td>{t.direction === "debit" ? formatRupiah(t.amount) : "-"}</Td>
              <Td>{formatRupiah(t.balanceAfter)}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
