import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { Card } from "@/components/ui";

export default async function ParentNotif() {
  const session = await requirePage({ roles: ["parent", "school_admin"] });
  const items = await prisma.notification.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">Notifikasi</h1>
      {items.map((n) => (
        <Card key={n.id}>
          <p className="font-semibold">{n.title}</p>
          <p className="text-sm">{n.body}</p>
        </Card>
      ))}
    </div>
  );
}
