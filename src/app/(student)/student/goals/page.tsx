import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { formatRupiah, percent } from "@/lib/format";
import { Card } from "@/components/ui";

export default async function StudentGoals() {
  const session = await requirePage({ roles: ["student", "school_admin"] });
  const student = await prisma.student.findFirst({
    where: { userId: session.userId },
    include: { goals: true },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Target Saya</h1>
      {student?.goals.map((g) => (
        <Card key={g.id}>
          <p className="font-semibold">{g.title}</p>
          <p>{formatRupiah(g.currentAmount)} / {formatRupiah(g.targetAmount)}</p>
          <p className="text-2xl font-bold">{percent(g.currentAmount, g.targetAmount)}%</p>
        </Card>
      ))}
    </div>
  );
}
