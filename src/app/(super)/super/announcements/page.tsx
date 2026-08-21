import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { Card, PageHeader } from "@/components/ui";

export default async function SuperAnnounce() {
  await requirePage({ roles: ["super_admin"] });
  const items = await prisma.announcement.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageHeader title="Pengumuman" subtitle="Maintenance, fitur baru, billing, tips. Target: semua / paket / sekolah." />
      {items.map((a) => (
        <Card key={a.id} className="mb-3">
          <p className="font-semibold">{a.title}</p>
          <p className="text-sm">{a.body}</p>
          <p className="text-xs text-muted">{a.target} · {a.isActive ? "aktif" : "nonaktif"}</p>
        </Card>
      ))}
    </div>
  );
}
