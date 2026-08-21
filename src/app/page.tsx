import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { PublicFooter, PublicHeader } from "@/components/shell";

const problems = [
  "Buku tabungan mudah hilang.",
  "Rekap kelas memakan waktu.",
  "Orang tua sulit memantau saldo.",
  "Penyerahan uang sulit dilacak.",
  "Laporan sering terlambat.",
  "Koreksi transaksi sulit diaudit.",
];

const solutions = [
  ["Setoran Digital", "Catat setoran individu atau massal dalam hitungan detik."],
  ["Buku Tabungan Digital", "Riwayat saldo yang tidak bisa hilang."],
  ["Dashboard Sekolah", "Pantau kas dan aktivitas secara real-time."],
  ["Portal Orang Tua", "Saldo, riwayat, dan pengajuan penarikan di HP."],
  ["Rekonsiliasi Kas", "Guru serahkan, bendahara konfirmasi, selisih tercatat."],
  ["Laporan Otomatis", "Export Excel/CSV kapan saja."],
  ["QR Siswa", "Scan, input nominal, selesai."],
  ["Literasi Finansial", "Target, badge, dan materi menabung yang ramah anak."],
];

const steps = [
  "Sekolah Daftar",
  "Setup Sekolah",
  "Import Siswa",
  "Guru Mulai Mencatat Setoran",
  "Bendahara Melakukan Rekonsiliasi",
  "Orang Tua Memantau",
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <section className="bg-gradient-to-b from-teal-50 to-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-semibold text-primary">SaaS Multi-Sekolah</p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-teal-950 md:text-5xl">
              Kelola Tabungan Siswa Lebih Mudah, Transparan, dan Terukur
            </h1>
            <p className="mt-4 text-lg text-muted">
              Satu platform untuk sekolah, guru, siswa, dan orang tua dalam mengelola tabungan siswa secara digital.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/register-school" className="min-h-12 px-6">Mulai Gratis</Button>
              <Button href="/login" variant="secondary" className="min-h-12 px-6">Lihat Demo</Button>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 text-sm text-teal-900">
              {["Setup cepat", "Mobile friendly", "Buku tabungan digital", "Laporan otomatis"].map((t) => (
                <div key={t} className="rounded-xl bg-white px-3 py-2 shadow-sm">✓ {t}</div>
              ))}
            </div>
          </div>
          <Card className="bg-white p-6">
            <p className="text-sm text-muted">Contoh dashboard sekolah</p>
            <p className="mt-2 text-3xl font-bold">Rp325.750.000</p>
            <p className="text-sm text-muted">Total saldo siswa</p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-teal-50 p-3"><b>742</b><br />Siswa</div>
              <div className="rounded-xl bg-amber-50 p-3"><b>Rp12,4 jt</b><br />Setoran bulan ini</div>
              <div className="rounded-xl bg-emerald-50 p-3"><b>87</b><br />Transaksi hari ini</div>
              <div className="rounded-xl bg-rose-50 p-3"><b>Rp2,25 jt</b><br />Menunggu rekonsiliasi</div>
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold text-teal-950">Tidak perlu lagi rekap tabungan manual</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {problems.map((p) => (
            <Card key={p}><p className="font-medium">{p}</p></Card>
          ))}
        </div>
      </section>

      <section id="untuk-sekolah" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-3xl font-bold text-teal-950">Semua aktivitas tabungan dalam satu sistem</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {solutions.map(([t, d]) => (
              <Card key={t}>
                <h3 className="font-semibold text-primary">{t}</h3>
                <p className="mt-2 text-sm text-muted">{d}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="cara-kerja" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold">Cara kerja</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-6">
          {steps.map((s, i) => (
            <li key={s} className="rounded-2xl bg-white p-4 shadow-sm">
              <span className="text-sm font-bold text-primary">{i + 1}</span>
              <p className="mt-2 font-medium">{s}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-teal-900 py-16 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-3xl font-bold">Fitur utama</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            <div><h3 className="font-semibold text-teal-200">Untuk Sekolah</h3><p className="mt-2 text-sm">Multi kelas, data siswa & guru, tahun ajaran, dashboard, laporan.</p></div>
            <div><h3 className="font-semibold text-teal-200">Untuk Guru</h3><p className="mt-2 text-sm">Setoran cepat, setoran massal, QR siswa, rekap harian.</p></div>
            <div><h3 className="font-semibold text-teal-200">Untuk Orang Tua</h3><p className="mt-2 text-sm">Saldo, riwayat, notifikasi, penarikan.</p></div>
            <div><h3 className="font-semibold text-teal-200">Untuk Siswa</h3><p className="mt-2 text-sm">Target tabungan, badge, challenge, literasi finansial.</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold">Harga yang bisa disesuaikan sekolah</h2>
        <p className="mt-2 text-muted">Paket dapat dikonfigurasi dari Super Admin. Mulai gratis.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            ["FREE", "Rp0", "50 siswa · 2 guru · laporan dasar"],
            ["BASIC", "Rp99.000/bln", "300 siswa · parent portal · QR · export"],
            ["PRO", "Rp199.000/bln", "1.000 siswa · WA · gamifikasi · branding"],
            ["ENTERPRISE", "Hubungi kami", "Unlimited · multi cabang · SLA"],
          ].map(([n, p, d]) => (
            <Card key={n}>
              <p className="text-sm font-semibold text-primary">{n}</p>
              <p className="mt-2 text-2xl font-bold">{p}</p>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </Card>
          ))}
        </div>
        <div className="mt-8"><Button href="/pricing">Lihat detail harga</Button></div>
      </section>

      <section className="bg-teal-50 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <p className="text-xs font-semibold uppercase text-amber-700">Testimoni dummy (development)</p>
          <blockquote className="mt-4 text-xl font-medium text-teal-950">
            “Rekap tabungan kelas yang sebelumnya memakan waktu berjam-jam sekarang dapat dilihat dalam beberapa menit.”
          </blockquote>
          <p className="mt-3 text-sm text-muted">Kepala Sekolah, SDIT Al Falah — dummy</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h2 className="text-3xl font-bold">Siap merapikan tabungan sekolah?</h2>
        <p className="mt-3 text-muted">Daftar sekolah, selesaikan onboarding, dan catat setoran pertama hari ini.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button href="/register-school">Mulai Gratis</Button>
          <Button href="/login" variant="secondary">Masuk Demo</Button>
        </div>
        <p className="mt-6 text-sm">
          Butuh bantuan? <Link href="/faq" className="text-primary underline">Baca FAQ</Link>
        </p>
      </section>
      <PublicFooter />
    </div>
  );
}
