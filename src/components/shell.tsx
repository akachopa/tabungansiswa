import Link from "next/link";
import { actionLogout } from "@/app/actions";
import type { SessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button, asFormAction} from "./ui";
import { SearchPalette } from "./client-forms";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { group: "Akademik" },
  { href: "/academic-years", label: "Tahun Ajaran" },
  { href: "/classes", label: "Kelas" },
  { href: "/students", label: "Siswa" },
  { href: "/parents", label: "Orang Tua" },
  { href: "/teachers", label: "Guru" },
  { group: "Tabungan" },
  { href: "/deposits", label: "Setoran" },
  { href: "/deposits/create", label: "Setoran Baru" },
  { href: "/deposits/bulk", label: "Setoran Massal" },
  { href: "/deposits/scan", label: "Scan QR" },
  { href: "/withdrawals", label: "Penarikan" },
  { href: "/reconciliation", label: "Rekonsiliasi" },
  { href: "/closing", label: "Closing" },
  { href: "/corrections", label: "Koreksi" },
  { group: "Laporan" },
  { href: "/reports/balances", label: "Saldo" },
  { href: "/reports/transactions", label: "Transaksi" },
  { href: "/reports/classes", label: "Per Kelas" },
  { href: "/reports/cash", label: "Kas" },
  { href: "/reports/reconciliation", label: "Rekonsiliasi" },
  { group: "Literasi" },
  { href: "/goals", label: "Target" },
  { href: "/literacy", label: "Materi" },
  { group: "Administrasi" },
  { href: "/users", label: "User" },
  { href: "/notifications", label: "Notifikasi" },
  { href: "/students/import", label: "Import" },
  { href: "/audit", label: "Audit Trail" },
  { href: "/settings", label: "Pengaturan" },
  { href: "/billing", label: "Paket & Tagihan" },
];

export async function AppShell({
  session,
  children,
}: {
  session: SessionUser;
  children: React.ReactNode;
}) {
  const unread = await prisma.notification.count({
    where: { userId: session.userId, isRead: false },
  });
  const school = session.schoolId
    ? await prisma.school.findUnique({ where: { id: session.schoolId } })
    : null;

  return (
    <div className="min-h-screen bg-background">
      <aside className="no-print fixed inset-y-0 left-0 hidden w-64 overflow-y-auto border-r border-teal-100 bg-white lg:block">
        <div className="px-5 py-5">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-primary">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white">TS</span>
            <span>Tabungan Siswa</span>
          </Link>
          <p className="mt-3 truncate text-xs text-muted">{school?.name}</p>
        </div>
        <nav className="px-3 pb-8">
          {NAV.map((item, i) =>
            "group" in item && item.group ? (
              <p key={i} className="mt-4 px-3 text-[11px] font-semibold uppercase tracking-wider text-teal-700/70">
                {item.group}
              </p>
            ) : (
              <Link
                key={item.href}
                href={item.href!}
                className="mt-0.5 block rounded-lg px-3 py-2 text-sm text-teal-950 hover:bg-teal-50"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
      </aside>
      <div className="lg:pl-64">
        <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-teal-100 bg-white/90 px-4 py-3 backdrop-blur">
          <div className="lg:hidden">
            <Link href="/dashboard" className="font-bold text-primary">TS</Link>
          </div>
          <SearchPalette schoolId={session.schoolId} />
          <div className="flex items-center gap-3">
            <Link href="/notifications" className="relative text-sm font-medium text-teal-800">
              Notifikasi
              {unread > 0 ? (
                <span className="ml-1 rounded-full bg-rose-500 px-1.5 text-[10px] text-white">{unread}</span>
              ) : null}
            </Link>
            <span className="hidden text-sm text-muted sm:inline">{session.name}</span>
            <form action={asFormAction(actionLogout)}>
              <Button variant="ghost" type="submit">Keluar</Button>
            </form>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6">{children}</main>
        <nav className="no-print fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-teal-100 bg-white lg:hidden">
          {[
            ["/dashboard", "Home"],
            ["/deposits/create", "Setoran"],
            ["/deposits/scan", "Scan"],
            ["/students", "Siswa"],
            ["/settings", "Akun"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="grid min-h-14 place-items-center text-xs font-medium text-teal-800">
              {label}
            </Link>
          ))}
        </nav>
        <div className="h-16 lg:hidden" />
      </div>
    </div>
  );
}

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-teal-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-primary">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white">TS</span>
          Tabungan Siswa
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium text-teal-900 md:flex">
          <Link href="/">Beranda</Link>
          <Link href="/features">Fitur</Link>
          <Link href="/#cara-kerja">Cara Kerja</Link>
          <Link href="/#untuk-sekolah">Untuk Sekolah</Link>
          <Link href="/pricing">Harga</Link>
          <Link href="/faq">FAQ</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Button href="/login" variant="ghost">Masuk</Button>
          <Button href="/register-school">Daftar Sekolah</Button>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-teal-100 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Tabungan Siswa. Platform tabungan dan literasi keuangan siswa.</p>
        <div className="flex gap-4">
          <Link href="/terms">Syarat</Link>
          <Link href="/privacy">Privasi</Link>
          <Link href="/about">Tentang</Link>
        </div>
      </div>
    </footer>
  );
}

export function MobileFooter({
  items,
}: {
  items: { href: string; label: string }[];
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-teal-100 bg-white">
      {items.map((item) => (
        <Link key={item.href} href={item.href} className="grid min-h-14 place-items-center text-[11px] font-semibold text-teal-800">
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
