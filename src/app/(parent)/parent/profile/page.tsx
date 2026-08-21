import { requirePage } from "@/lib/guard";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui";

export default async function ParentProfile() {
  const session = await requirePage({ roles: ["parent", "school_admin"] });
  const parent = await prisma.parent.findFirst({ where: { userId: session.userId } });
  return (
    <Card>
      <h1 className="text-xl font-bold">Profil</h1>
      <p className="mt-3">{session.name}</p>
      <p className="text-sm text-muted">{session.email}</p>
      <p className="mt-2 text-sm">{parent?.phone}</p>
    </Card>
  );
}
