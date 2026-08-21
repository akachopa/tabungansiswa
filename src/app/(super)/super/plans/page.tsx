import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Card, PageHeader } from "@/components/ui";

export default async function SuperPlans() {
  await requirePage({ roles: ["super_admin"] });
  const plans = await prisma.plan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageHeader title="Paket" subtitle="Pricing configurable dari Super Admin." />
      <div className="grid gap-4 md:grid-cols-2">
        {plans.map((p) => (
          <Card key={p.id}>
            <p className="font-semibold">{p.name} ({p.code})</p>
            <p>{formatRupiah(p.priceMonthly)} / bulan</p>
            <p className="text-sm text-muted">Max siswa {p.maxStudents} · max user {p.maxUsers}</p>
            <pre className="mt-2 overflow-auto text-xs">{p.features}</pre>
          </Card>
        ))}
      </div>
    </div>
  );
}
