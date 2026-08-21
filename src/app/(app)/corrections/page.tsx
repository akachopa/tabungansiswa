import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionVoidTransaction } from "@/app/actions";
import { formatRupiah } from "@/lib/format";
import { Button, PageHeader, Table, Td, Th, inputClass, asFormAction} from "@/components/ui";

export default async function CorrectionsPage() {
  const session = await requireSchoolPage();
  const txs = await prisma.transaction.findMany({
    where: { schoolId: session.schoolId!, type: { in: ["deposit", "withdrawal", "opening_balance", "adjustment"] } },
    include: { student: true },
    orderBy: { createdAt: "desc" },
    take: 80,
  });
  return (
    <div>
      <PageHeader title="Koreksi Transaksi" subtitle="Tidak ada edit langsung. Void lalu reversal, alasan wajib." />
      <Table>
        <thead><tr><Th>Ref</Th><Th>Siswa</Th><Th>Jenis</Th><Th>Nominal</Th><Th>Status</Th><Th>Koreksi</Th></tr></thead>
        <tbody>
          {txs.map((t) => (
            <tr key={t.id}>
              <Td>{t.referenceNumber}</Td>
              <Td>{t.student.name}</Td>
              <Td>{t.type}</Td>
              <Td>{formatRupiah(t.amount)}</Td>
              <Td>{t.status}</Td>
              <Td>
                {t.status !== "voided" && t.type !== "reversal" ? (
                  <form action={asFormAction(actionVoidTransaction)} className="flex gap-2">
                    <input type="hidden" name="transaction_id" value={t.id} />
                    <input className={`${inputClass} w-40`} name="reason" placeholder="Alasan" required />
                    <Button type="submit" variant="danger">Void</Button>
                  </form>
                ) : (
                  "-"
                )}
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
