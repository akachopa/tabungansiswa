import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { formatRupiah, percent } from "@/lib/format";
import { Card } from "@/components/ui";

export default async function ParentGoals() {
  const session = await requirePage({ roles: ["parent", "school_admin"] });
  const parent = await prisma.parent.findFirst({
    where: { userId: session.userId },
    include: { children: { include: { student: { include: { goals: true } } } } },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Target</h1>
      {parent?.children.flatMap((c) => c.student.goals.map((g) => (
        <Card key={g.id}>
          <p className="text-sm text-muted">{c.student.name}</p>
          <p className="font-semibold">{g.title}</p>
          <p>{formatRupiah(g.currentAmount)} / {formatRupiah(g.targetAmount)} ({percent(g.currentAmount, g.targetAmount)}%)</p>
        </Card>
      )))}
    </div>
  );
}
