import { PublicFooter, PublicHeader } from "@/components/shell";
import { Card } from "@/components/ui";

export default function FeaturesPage() {
  const groups = [
    ["Sekolah", ["Multi kelas & tahun ajaran", "Dashboard kas real-time", "Laporan saldo, transaksi, kelas, kas", "Audit trail", "Import siswa/guru"]],
    ["Guru", ["Setoran 3–5 langkah", "Setoran massal satu halaman", "Scan QR siswa", "Rekap harian", "Serahkan uang ke bendahara"]],
    ["Bendahara", ["Terima setoran guru", "Penarikan dengan approval", "Koreksi via void/reversal", "Closing harian", "Rekonsiliasi selisih"]],
    ["Orang tua & siswa", ["Portal mobile-first", "Target tabungan", "Badge & streak", "Materi literasi", "Pengajuan penarikan"]],
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-bold">Fitur Tabungan Siswa</h1>
        <p className="mt-2 text-muted">Dirancang untuk operasional sekolah yang sederhana, aman, dan transparan.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {groups.map(([title, items]) => (
            <Card key={String(title)}>
              <h2 className="font-semibold text-primary">{title as string}</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                {(items as string[]).map((i) => <li key={i}>{i}</li>)}
              </ul>
            </Card>
          ))}
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
