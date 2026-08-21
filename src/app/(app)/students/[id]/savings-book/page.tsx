import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Button, Card, PageHeader, Table, Td, Th } from "@/components/ui";

export default async function SavingsBookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string; from?: string; to?: string }>;
}) {
  const session = await requireSchoolPage();
  const { id } = await params;
  const sp = await searchParams;
  const student = await prisma.student.findFirst({
    where: { id: Number(id), schoolId: session.schoolId! },
    include: { class: true, account: true },
  });
  if (!student) notFound();
  const txs = await prisma.transaction.findMany({
    where: {
      schoolId: session.schoolId!,
      studentId: student.id,
      ...(sp.type ? { type: sp.type } : {}),
      ...(sp.from || sp.to
        ? { transactionDate: { gte: sp.from || "2000-01-01", lte: sp.to || "2100-01-01" } }
        : {}),
    },
    orderBy: [{ transactionDate: "desc" }, { id: "desc" }],
  });

  return (
    <div>
      <PageHeader
        title={`Buku Tabungan · ${student.name}`}
        subtitle={student.class?.name}
        actions={
          <>
            <Button href={`/api/v1/reports/savings-book/${student.id}?format=csv`} variant="secondary">Excel/CSV</Button>
            <Button href={`/deposits/${txs[0]?.id ?? ""}/receipt`} variant="secondary">Cetak</Button>
          </>
        }
      />
      <Card className="mb-4">
        <p className="text-sm text-muted">Saldo Saat Ini</p>
        <p className="text-3xl font-bold">{formatRupiah(student.account?.balance ?? 0)}</p>
      </Card>
      <form className="mb-4 flex flex-wrap gap-2">
        <input type="date" name="from" defaultValue={sp.from} className="min-h-11 rounded-xl border border-teal-200 px-3" />
        <input type="date" name="to" defaultValue={sp.to} className="min-h-11 rounded-xl border border-teal-200 px-3" />
        <select name="type" defaultValue={sp.type || ""} className="min-h-11 rounded-xl border border-teal-200 px-3">
          <option value="">Semua jenis</option>
          <option value="deposit">Setoran</option>
          <option value="withdrawal">Penarikan</option>
          <option value="reversal">Reversal</option>
          <option value="opening_balance">Saldo awal</option>
        </select>
        <Button type="submit" variant="secondary">Filter</Button>
      </form>
      <Table>
        <thead>
          <tr>
            <Th>Tanggal</Th><Th>Referensi</Th><Th>Keterangan</Th><Th>Masuk</Th><Th>Keluar</Th><Th>Saldo</Th>
          </tr>
        </thead>
        <tbody>
          {txs.map((t) => (
            <tr key={t.id}>
              <Td>{t.transactionDate}</Td>
              <Td>{t.referenceNumber}</Td>
              <Td>{t.notes || t.type}{t.status === "voided" ? " (void)" : ""}</Td>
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
