import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Button, PageHeader, Table, Td, Th } from "@/components/ui";

export default async function DepositsPage() {
  const session = await requireSchoolPage();
  const txs = await prisma.transaction.findMany({
    where: { schoolId: session.schoolId!, type: "deposit" },
    include: { student: { include: { class: true } }, createdBy: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <PageHeader
        title="Setoran"
        actions={
          <>
            <Button href="/deposits/create">+ Setoran</Button>
            <Button href="/deposits/bulk" variant="secondary">Massal</Button>
            <Button href="/deposits/scan" variant="secondary">Scan QR</Button>
          </>
        }
      />
      <Table>
        <thead><tr><Th>Ref</Th><Th>Tanggal</Th><Th>Siswa</Th><Th>Kelas</Th><Th>Nominal</Th><Th>Status serah</Th><Th>Petugas</Th></tr></thead>
        <tbody>
          {txs.map((t) => (
            <tr key={t.id}>
              <Td><a className="text-primary" href={`/deposits/${t.id}/receipt`}>{t.referenceNumber}</a></Td>
              <Td>{t.transactionDate}</Td>
              <Td>{t.student.name}</Td>
              <Td>{t.student.class?.name}</Td>
              <Td>{formatRupiah(t.amount)}</Td>
              <Td>{t.handoverStatus}</Td>
              <Td>{t.createdBy?.name}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
