import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { PageHeader, Table, Td, Th } from "@/components/ui";

export default async function RecReportPage() {
  const session = await requireSchoolPage();
  const items = await prisma.reconciliation.findMany({
    where: { schoolId: session.schoolId! },
    include: { teacher: true, class: true, receivedBy: true },
    orderBy: { handoverDate: "desc" },
  });
  return (
    <div>
      <PageHeader title="Laporan Rekonsiliasi" />
      <Table>
        <thead>
          <tr>
            <Th>Tanggal</Th><Th>Guru</Th><Th>Kelas</Th><Th>System</Th><Th>Received</Th><Th>Difference</Th><Th>Status</Th><Th>Bendahara</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id}>
              <Td>{r.handoverDate}</Td>
              <Td>{r.teacher?.name}</Td>
              <Td>{r.class?.name}</Td>
              <Td>{formatRupiah(r.systemAmount)}</Td>
              <Td>{r.receivedAmount != null ? formatRupiah(r.receivedAmount) : "-"}</Td>
              <Td>{r.difference != null ? formatRupiah(r.difference) : "-"}</Td>
              <Td>{r.status}</Td>
              <Td>{r.receivedBy?.name}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
