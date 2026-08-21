import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Card, Table, Td, Th } from "@/components/ui";

export default async function ParentSavings() {
  const session = await requirePage({ roles: ["parent", "school_admin"] });
  const parent = await prisma.parent.findFirst({
    where: { userId: session.userId },
    include: { children: { include: { student: { include: { transactions: { orderBy: { transactionDate: "desc" }, take: 20 }, account: true, class: true } } } } },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Tabungan Anak</h1>
      {parent?.children.map((c) => (
        <Card key={c.id}>
          <p className="font-semibold">{c.student.name} — {c.student.class?.name}</p>
          <p className="text-2xl font-bold">{formatRupiah(c.student.account?.balance ?? 0)}</p>
          <Table>
            <thead><tr><Th>Tanggal</Th><Th>Keterangan</Th><Th>Nominal</Th></tr></thead>
            <tbody>
              {c.student.transactions.map((t) => (
                <tr key={t.id}>
                  <Td>{t.transactionDate}</Td>
                  <Td>{t.type}</Td>
                  <Td>{t.direction === "credit" ? "+" : "-"}{formatRupiah(t.amount)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      ))}
    </div>
  );
}
