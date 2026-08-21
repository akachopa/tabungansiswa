import Link from "next/link";
import { requirePage } from "@/lib/guard";
import { actionLogout } from "@/app/actions";
import { MobileFooter } from "@/components/shell";
import { Button, asFormAction} from "@/components/ui";

export default async function ParentLayout({ children }: { children: React.ReactNode }) {
  await requirePage({ roles: ["parent", "school_admin"] });
  return (
    <div className="min-h-screen bg-background pb-16">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-teal-100 bg-white px-4 py-3">
        <Link href="/parent" className="font-bold text-primary">Portal Orang Tua</Link>
        <form action={asFormAction(actionLogout)}><Button variant="ghost" type="submit">Keluar</Button></form>
      </header>
      <main className="mx-auto max-w-lg px-4 py-5">{children}</main>
      <MobileFooter
        items={[
          { href: "/parent", label: "Home" },
          { href: "/parent/savings", label: "Tabungan" },
          { href: "/parent/goals", label: "Target" },
          { href: "/parent/notifications", label: "Notifikasi" },
          { href: "/parent/profile", label: "Profil" },
        ]}
      />
    </div>
  );
}
