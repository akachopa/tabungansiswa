import { Card } from "@/components/ui";
import { PublicFooter, PublicHeader } from "@/components/shell";
import { LoginForm } from "@/components/client-forms";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const next = sp.next || "";
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <div className="mx-auto w-full max-w-md px-4 py-12">
        <Card>
          <h1 className="text-2xl font-bold">Masuk</h1>
          <p className="mt-1 text-sm text-muted">Gunakan akun sekolah, orang tua, siswa, atau super admin.</p>
          <div className="mt-6">
            <LoginForm next={next} />
          </div>
          <div className="mt-6 rounded-xl bg-teal-50 p-3 text-xs text-teal-900">
            <p className="font-semibold">Akun demo (kata sandi: Password123!)</p>
            <ul className="mt-2 space-y-1">
              <li>super@tabungansiswa.id — Super Admin</li>
              <li>ahmad.fauzan@sditalfalah.sch.id — Admin Sekolah</li>
              <li>rina@sditalfalah.sch.id — Guru</li>
              <li>bendahara@sditalfalah.sch.id — Bendahara</li>
              <li>nur.aisyah@example.com — Orang Tua</li>
              <li>alif@siswa.sditalfalah.sch.id — Siswa</li>
            </ul>
          </div>
        </Card>
      </div>
      <PublicFooter />
    </div>
  );
}
