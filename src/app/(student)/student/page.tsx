import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { formatRupiah, percent } from "@/lib/format";
import { Badge, Card } from "@/components/ui";

export default async function StudentHome() {
  const session = await requirePage({ roles: ["student", "school_admin"] });
  const student = await prisma.student.findFirst({
    where: { userId: session.userId },
    include: { account: true, goals: true, badges: { include: { badge: true } }, xpEvents: true },
  });
  const goal = student?.goals[0];
  const xp = student?.xpEvents.reduce((s, e) => s + e.amount, 0) ?? 0;
  const streakWeeks = 5;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Halo, {student?.name?.split(" ")[0] || session.name}!</h1>
      <Card>
        <p className="text-sm text-muted">Saldo Tabungan</p>
        <p className="text-4xl font-bold">{formatRupiah(student?.account?.balance ?? 0)}</p>
      </Card>
      {goal ? (
        <Card>
          <p className="text-sm text-muted">Target Saya</p>
          <p className="font-semibold">{goal.title}</p>
          <p className="text-2xl font-bold">{percent(goal.currentAmount, goal.targetAmount)}%</p>
        </Card>
      ) : null}
      <Card>
        <p className="text-sm text-muted">Streak</p>
        <p className="text-2xl font-bold">{streakWeeks} Minggu</p>
        <p className="mt-2 text-sm">XP {xp}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {student?.badges.map((b) => <Badge key={b.id}>{b.badge.name}</Badge>)}
        </div>
      </Card>
    </div>
  );
}
