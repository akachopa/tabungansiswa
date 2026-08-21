import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { Card } from "@/components/ui";
import { ParentWithdrawForm } from "@/components/client-forms";

export default async function ParentWithdraw() {
  const session = await requirePage({ roles: ["parent", "school_admin"] });
  const parent = await prisma.parent.findFirst({
    where: { userId: session.userId },
    include: { children: { include: { student: true } } },
  });
  return (
    <Card>
      <h1 className="text-xl font-bold">Pengajuan Penarikan</h1>
      <div className="mt-4">
        <ParentWithdrawForm kids={parent?.children.map((c) => ({ id: c.student.id, name: c.student.name })) ?? []} />
      </div>
    </Card>
  );
}
