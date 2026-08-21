import { PublicFooter, PublicHeader } from "@/components/shell";

const faqs = [
  ["Apakah data sekolah terpisah?", "Ya. Setiap sekolah adalah tenant. Query selalu dibatasi school_id."],
  ["Apakah saldo bisa diubah langsung?", "Tidak. Setiap perubahan saldo wajib melalui transaksi ledger."],
  ["Bagaimana jika setoran terkirim dua kali?", "Gunakan Idempotency-Key. Transaksi yang sama hanya tersimpan sekali."],
  ["Apakah bisa import siswa lama beserta saldo?", "Ya. Import CSV lalu saldo awal menjadi transaksi opening balance."],
  ["Apakah transaksi bisa dihapus?", "Tidak hard delete. Koreksi memakai void lalu transaksi reversal."],
  ["Apakah ada aplikasi HP?", "Web sudah PWA dan mobile-first untuk guru, orang tua, dan siswa."],
];

export default function FaqPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold">FAQ</h1>
        <div className="mt-8 space-y-4">
          {faqs.map(([q, a]) => (
            <details key={q} className="rounded-2xl bg-white p-4 shadow-sm" open>
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-2 text-sm text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
