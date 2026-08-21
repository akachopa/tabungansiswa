import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Card, PageHeader, StatCard, Table, Td, Th } from "@/components/ui";

export default async function SuperHome() {
  await requirePage({ roles: ["super_admin"] });
  const [schools, active, trial, students, txToday, subs] = await Promise.all([
    prisma.school.count(),
    prisma.school.count({ where: { status: "active" } }),
    prisma.school.count({ where: { status: "trial" } }),
    prisma.student.count(),
    prisma.transaction.count({ where: { createdAt: { gte: new Date(new Date().toDateString()) } } }),
    prisma.subscription.findMany({ include: { plan: true, school: true } }),
  ]);
  const mrr = subs.filter((s) => s.status === "active").reduce((a, s) => a + s.plan.priceMonthly, 0);
  const latest = await prisma.school.findMany({ include: { subscription: { include: { plan: true } } }, orderBy: { createdAt: "desc" }, take: 8 });
  return (
    <div>
      <PageHeader title="Dashboard SaaS" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Schools" value={String(schools)} />
        <StatCard label="Active Schools" value={String(active)} />
        <StatCard label="Trial Schools" value={String(trial)} />
        <StatCard label="Total Students" value={String(students)} />
        <StatCard label="Transactions Today" value={String(txToday)} />
        <StatCard label="MRR" value={formatRupiah(mrr)} />
        <StatCard label="ARR" value={formatRupiah(mrr * 12)} />
        <StatCard label="Paid Schools" value={String(subs.filter((s) => s.status === "active" && s.plan.priceMonthly > 0).length)} />
      </div>
      <Card className="mt-6 p-0">
        <h2 className="px-4 pt-4 font-semibold">Sekolah terbaru</h2>
        <Table>
          <thead><tr><Th>Nama</Th><Th>Paket</Th><Th>Status</Th><Th>Daftar</Th></tr></thead>
          <tbody>
            {latest.map((s) => (
              <tr key={s.id}>
                <Td><a className="text-primary" href={`/super/schools/${s.id}`}>{s.name}</a></Td>
                <Td>{s.subscription?.plan.code}</Td>
                <Td>{s.status}</Td>
                <Td>{s.createdAt.toLocaleDateString("id-ID")}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
