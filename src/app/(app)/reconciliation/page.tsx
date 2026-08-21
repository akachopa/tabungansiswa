import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionHandover } from "@/app/actions";
import { formatRupiah } from "@/lib/format";
import { Badge, Button, Card, Field, PageHeader, Table, Td, Th, inputClass, asFormAction} from "@/components/ui";
import { ReceiveForm } from "@/components/client-forms";

export default async function ReconciliationPage() {
  const session = await requireSchoolPage();
  const schoolId = session.schoolId!;
  const [pending, recs, classes] = await Promise.all([
    prisma.transaction.aggregate({
      where: { schoolId, type: "deposit", status: "completed", handoverStatus: "pending" },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.reconciliation.findMany({
      where: { schoolId },
      include: { teacher: true, class: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.schoolClass.findMany({ where: { schoolId } }),
  ]);

  return (
    <div>
      <PageHeader title="Rekonsiliasi Guru → Bendahara" subtitle="Penyerahan fisik uang harus dikonfirmasi penerima." />
      <Card className="mb-6">
        <p className="text-sm text-muted">Setoran menunggu penyerahan</p>
        <p className="text-2xl font-bold">{formatRupiah(pending._sum.amount ?? 0)} · {pending._count} transaksi</p>
        <form action={asFormAction(actionHandover)} className="mt-4 flex flex-wrap items-end gap-3">
          <Field label="Kelas (opsional)">
            <select className={inputClass} name="class_id">
              <option value="">Semua</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Button type="submit">Serahkan ke Bendahara</Button>
        </form>
      </Card>
      <Table>
        <thead><tr><Th>Ref</Th><Th>Tanggal</Th><Th>Guru / Kelas</Th><Th>Sistem</Th><Th>Diterima</Th><Th>Selisih</Th><Th>Status</Th><Th></Th></tr></thead>
        <tbody>
          {recs.map((r) => (
            <tr key={r.id}>
              <Td>{r.referenceNumber}</Td>
              <Td>{r.handoverDate}</Td>
              <Td>{r.teacher?.name} · {r.class?.name}</Td>
              <Td>{formatRupiah(r.systemAmount)}</Td>
              <Td>{r.receivedAmount != null ? formatRupiah(r.receivedAmount) : "-"}</Td>
              <Td>{r.difference != null ? formatRupiah(r.difference) : "-"}</Td>
              <Td><Badge tone={r.status === "discrepancy" ? "rose" : r.status === "reconciled" ? "green" : "amber"}>{r.status}</Badge></Td>
              <Td>{r.status === "waiting_handover" ? <ReceiveForm id={r.id} systemAmount={r.systemAmount} /> : null}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
