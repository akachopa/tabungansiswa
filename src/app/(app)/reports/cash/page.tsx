import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { PageHeader, Table, Td, Th } from "@/components/ui";

export default async function CashReportPage() {
  const session = await requireSchoolPage();
  const items = await prisma.dailyClosing.findMany({
    where: { schoolId: session.schoolId! },
    orderBy: { closingDate: "desc" },
  });
  return (
    <div>
      <PageHeader title="Laporan Kas" />
      <Table>
        <thead>
          <tr>
            <Th>Tanggal</Th><Th>Opening</Th><Th>Deposit</Th><Th>Withdrawal</Th><Th>Adjustment</Th><Th>Expected</Th><Th>Actual</Th><Th>Difference</Th><Th>Closing</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id}>
              <Td>{c.closingDate}</Td>
              <Td>{formatRupiah(c.openingBalance)}</Td>
              <Td>{formatRupiah(c.depositAmount)}</Td>
              <Td>{formatRupiah(c.withdrawalAmount)}</Td>
              <Td>{formatRupiah(c.adjustmentAmount)}</Td>
              <Td>{formatRupiah(c.expectedCash)}</Td>
              <Td>{formatRupiah(c.actualCash)}</Td>
              <Td>{formatRupiah(c.difference)}</Td>
              <Td>{formatRupiah(c.closingBalance)}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
