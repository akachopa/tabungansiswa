import { PublicFooter, PublicHeader } from "@/components/shell";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold">Tentang Tabungan Siswa</h1>
        <p className="mt-4 text-muted">
          Tabungan Siswa adalah platform tabungan dan literasi keuangan siswa. Tiga pilar: administrasi sekolah,
          transparansi bagi guru dan orang tua, serta edukasi kebiasaan menabung.
        </p>
        <p className="mt-4 text-muted">
          North star kami: jumlah siswa yang aktif menabung secara konsisten setiap bulan — bukan hanya nominal uang.
        </p>
      </div>
      <PublicFooter />
    </div>
  );
}
