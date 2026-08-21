import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { formatRupiah, percent } from "@/lib/format";
import { Button, Card } from "@/components/ui";

export default async function ParentHome() {
  const session = await requirePage({ roles: ["parent", "school_admin"] });
  const parent = await prisma.parent.findFirst({
    where: { userId: session.userId },
    include: {
      children: {
        include: {
          student: { include: { account: true, class: true, goals: true } },
        },
      },
    },
  });
  const kids = parent?.children.map((c) => c.student) ?? [];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Halo, {session.name}</h1>
      {kids.map((k) => {
        const goal = k.goals[0];
        return (
          <Card key={k.id}>
            <p className="font-semibold">{k.name}</p>
            <p className="text-sm text-muted">Kelas {k.class?.name}</p>
            <p className="mt-3 text-sm text-muted">Saldo</p>
            <p className="text-3xl font-bold">{formatRupiah(k.account?.balance ?? 0)}</p>
            {goal ? (
              <div className="mt-4">
                <p className="text-sm">Target {goal.title}</p>
                <p className="text-sm">{formatRupiah(goal.currentAmount)} / {formatRupiah(goal.targetAmount)} ({percent(goal.currentAmount, goal.targetAmount)}%)</p>
                <div className="mt-2 h-2 rounded-full bg-teal-100">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${percent(goal.currentAmount, goal.targetAmount)}%` }} />
                </div>
              </div>
            ) : null}
          </Card>
        );
      })}
      {kids.length > 1 ? <p className="text-sm text-muted">Pilih anak di menu Tabungan untuk melihat rincian.</p> : null}
      <Button href="/parent/withdraw" className="w-full">Ajukan Penarikan</Button>
    </div>
  );
}
