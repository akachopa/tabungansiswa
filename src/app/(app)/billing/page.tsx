import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Badge, Button, Card, PageHeader } from "@/components/ui";

export default async function BillingPage() {
  const session = await requireSchoolPage();
  const sub = await prisma.subscription.findUnique({
    where: { schoolId: session.schoolId! },
    include: { plan: true, invoices: { include: { payments: true }, orderBy: { createdAt: "desc" } } },
  });
  const usage = await prisma.student.count({ where: { schoolId: session.schoolId! } });
  const near = sub && sub.plan.maxStudents > 0 && usage / sub.plan.maxStudents >= 0.8;
  return (
    <div className="max-w-2xl">
      <PageHeader title="Paket & Tagihan" />
      <Card>
        <p className="text-sm text-muted">Paket saat ini</p>
        <p className="text-2xl font-bold">{sub?.plan.name}</p>
        <Badge>{sub?.status}</Badge>
        <p className="mt-3 text-sm">Siswa: {usage} / {sub?.plan.maxStudents === 0 ? "∞" : sub?.plan.maxStudents}</p>
        {near ? (
          <p className="mt-2 text-sm text-amber-800">
            Anda telah menggunakan {usage} dari {sub?.plan.maxStudents} siswa. <Button href="/pricing" variant="accent">Upgrade Paket</Button>
          </p>
        ) : null}
        <p className="mt-4 text-sm text-muted">Pembayaran gateway (Midtrans/Xendit/Tripay) dapat dihubungkan kemudian. Saat ini tagihan manual.</p>
      </Card>
      <div className="mt-4">
        <h2 className="mb-2 font-semibold">Tagihan</h2>
        {sub?.invoices.map((inv) => (
          <Card key={inv.id} className="mb-2 flex items-center justify-between">
            <div>
              <p className="font-medium">{inv.number}</p>
              <p className="text-sm text-muted">{inv.status}</p>
            </div>
            <p>{formatRupiah(inv.amount)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
