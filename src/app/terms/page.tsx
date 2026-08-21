import { PublicFooter, PublicHeader } from "@/components/shell";

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <article className="mx-auto max-w-3xl px-4 py-12 prose">
        <h1 className="text-3xl font-bold">Syarat & Ketentuan</h1>
        <p className="mt-4 text-sm text-muted">Penggunaan layanan Tabungan Siswa berarti sekolah setuju menjaga data siswa, tidak menyalahgunakan akses, dan bertanggung jawab atas petugas yang diberi role. Transaksi keuangan bersifat auditabel dan tidak dihapus permanen.</p>
      </article>
      <PublicFooter />
    </div>
  );
}
