import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Card, PageHeader, StatCard } from "@/components/ui";

export default async function SuperSchoolDetail({ params }: { params: Promise<{ id: string }> }) {
  await requirePage({ roles: ["super_admin"] });
  const { id } = await params;
  const school = await prisma.school.findUnique({
    where: { id: Number(id) },
    include: {
      subscription: { include: { plan: true } },
      users: { include: { roles: { include: { role: true } } } },
      _count: { select: { students: true, transactions: true } },
    },
  });
  if (!school) notFound();
  const balance = await prisma.savingsAccount.aggregate({ where: { schoolId: school.id }, _sum: { balance: true } });
  return (
    <div>
      <PageHeader title={school.name} subtitle={`${school.slug} · ${school.npsn}`} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Siswa" value={String(school._count.students)} />
        <StatCard label="Transaksi" value={String(school._count.transactions)} />
        <StatCard label="Saldo" value={formatRupiah(balance._sum.balance ?? 0)} />
      </div>
      <Card className="mt-4">
        <p>Status: {school.status}</p>
        <p>Paket: {school.subscription?.plan.name} ({school.subscription?.status})</p>
        <p>Trial berakhir: {school.subscription?.trialEndsAt?.toLocaleDateString("id-ID") ?? "-"}</p>
      </Card>
      <Card className="mt-4">
        <h2 className="font-semibold">User</h2>
        <ul className="mt-2 text-sm">
          {school.users.map((u) => (
            <li key={u.id}>{u.name} · {u.email} · {u.roles.map((r) => r.role.name).join(", ")}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted">Impersonate hanya boleh dengan audit ketat dan tidak mengubah transaksi tanpa mekanisme khusus.</p>
      </Card>
    </div>
  );
}
