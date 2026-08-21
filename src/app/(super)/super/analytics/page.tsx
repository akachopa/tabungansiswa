import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { Card, PageHeader } from "@/components/ui";

export default async function SuperAnalytics() {
  await requirePage({ roles: ["super_admin"] });
  const schools = await prisma.school.count();
  const deposits = await prisma.transaction.count({ where: { type: "deposit" } });
  return (
    <div>
      <PageHeader title="Analitik" subtitle="Activation: sekolah membuat ≥ 10 transaksi setoran." />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-sm text-muted">Funnel</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li>Visitor → Register</li>
            <li>Register → Onboarding</li>
            <li>Onboarding → First Student</li>
            <li>First Student → First Deposit</li>
            <li>First Deposit → 10 Transactions</li>
            <li>Trial → Paid</li>
          </ul>
        </Card>
        <Card>
          <p>Sekolah: {schools}</p>
          <p>Setoran tercatat: {deposits}</p>
        </Card>
      </div>
    </div>
  );
}
