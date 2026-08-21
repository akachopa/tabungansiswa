import Link from "next/link";
import { requirePage } from "@/lib/guard";
import { actionLogout } from "@/app/actions";
import { Button, asFormAction} from "@/components/ui";

const NAV = [
  ["/super", "Dashboard"],
  ["/super/schools", "Sekolah"],
  ["/super/plans", "Paket"],
  ["/super/subscriptions", "Subscription"],
  ["/super/announcements", "Pengumuman"],
  ["/super/support", "Support"],
  ["/super/analytics", "Analitik"],
];

export default async function SuperLayout({ children }: { children: React.ReactNode }) {
  await requirePage({ roles: ["super_admin"] });
  return (
    <div className="min-h-screen bg-slate-50 lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r bg-slate-900 p-4 text-white lg:block">
        <p className="font-bold">Super Admin</p>
        <nav className="mt-6 space-y-1 text-sm">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="block rounded-lg px-3 py-2 hover:bg-white/10">{label}</Link>
          ))}
        </nav>
      </aside>
      <header className="flex items-center justify-between border-b bg-white px-4 py-3">
        <p className="font-semibold">Platform SaaS</p>
        <form action={asFormAction(actionLogout)}><Button variant="ghost" type="submit">Keluar</Button></form>
      </header>
      <main className="p-6">{children}</main>
    </div>
  );
}
