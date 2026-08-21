import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionMarkNotificationRead } from "@/app/actions";
import { formatDateTimeID } from "@/lib/format";
import { Card, PageHeader, asFormAction} from "@/components/ui";

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const session = await requireSchoolPage();
  const sp = await searchParams;
  const cats = ["Semua", "Transaksi", "Penarikan", "Rekonsiliasi", "Sistem", "Billing"];
  const items = await prisma.notification.findMany({
    where: {
      userId: session.userId,
      ...(sp.cat && sp.cat !== "Semua" ? { category: sp.cat.toLowerCase() } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div>
      <PageHeader title="Pusat Notifikasi" />
      <div className="mb-4 flex flex-wrap gap-2">
        {cats.map((c) => (
          <a key={c} href={`?cat=${c}`} className="rounded-full bg-white px-3 py-1 text-sm border border-teal-100">{c}</a>
        ))}
      </div>
      <div className="space-y-2">
        {items.map((n) => (
          <Card key={n.id} className={n.isRead ? "opacity-70" : ""}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase text-muted">{n.category}</p>
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm">{n.body}</p>
                <p className="mt-1 text-xs text-muted">{formatDateTimeID(n.createdAt)}</p>
              </div>
              {!n.isRead ? (
                <form action={asFormAction(actionMarkNotificationRead.bind(null, n.id))}>
                  <button className="text-sm text-primary" type="submit">Tandai dibaca</button>
                </form>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
