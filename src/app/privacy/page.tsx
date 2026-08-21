import { PublicFooter, PublicHeader } from "@/components/shell";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <article className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold">Kebijakan Privasi</h1>
        <p className="mt-4 text-sm text-muted">
          Data siswa diperlakukan sebagai data yang wajib dilindungi. Kami menerapkan minimasi data, pembatasan peran,
          audit akses, dan isolasi antar sekolah. Password, OTP, dan token lengkap tidak dicatat di log aplikasi.
        </p>
      </article>
      <PublicFooter />
    </div>
  );
}
