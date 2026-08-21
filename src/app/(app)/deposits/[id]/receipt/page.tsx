import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatDateID, formatRupiah } from "@/lib/format";
import { Card } from "@/components/ui";
import { PrintButton } from "@/components/print-button";

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireSchoolPage();
  const { id } = await params;
  const tx = await prisma.transaction.findFirst({
    where: { id: Number(id), schoolId: session.schoolId! },
    include: { student: { include: { class: true } }, createdBy: true, school: true },
  });
  if (!tx) notFound();
  return (
    <div className="mx-auto max-w-md">
      <div className="no-print mb-4">
        <PrintButton />
      </div>
      <Card className="text-center">
        <p className="text-xs font-semibold tracking-[0.2em]">BUKTI SETORAN</p>
        <h1 className="mt-2 text-xl font-bold">{tx.school.name}</h1>
        <p className="text-sm text-muted">{formatDateID(tx.transactionDate)}</p>
        <div className="mt-6 space-y-1 text-left text-sm">
          <p>Nama: {tx.student.name}</p>
          <p>Kelas: {tx.student.class?.name}</p>
          <p>Setoran: {formatRupiah(tx.amount)}</p>
          <p>Saldo sebelumnya: {formatRupiah(tx.balanceBefore)}</p>
          <p>Saldo sekarang: {formatRupiah(tx.balanceAfter)}</p>
          <p>Ref: {tx.referenceNumber}</p>
          <p>Petugas: {tx.createdBy?.name}</p>
        </div>
        <p className="mt-6 text-xs text-muted">{tx.school.receiptFooter || "Powered by Tabungan Siswa"}</p>
      </Card>
    </div>
  );
}
