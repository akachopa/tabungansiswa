import { PublicFooter, PublicHeader } from "@/components/shell";
import { Button, Card } from "@/components/ui";

export default function PricingPage() {
  const plans = [
    { name: "FREE", price: "Rp0", items: ["Maksimal 50 siswa", "2 guru", "Buku tabungan digital", "Setoran", "Laporan dasar", "1 tahun ajaran aktif"] },
    { name: "BASIC", price: "Rp99.000 / bulan", items: ["Maksimal 300 siswa", "Guru unlimited", "Parent portal", "QR siswa", "Setoran massal", "Laporan lengkap", "Export Excel/PDF"] },
    { name: "PRO", price: "Rp199.000 / bulan", items: ["Maksimal 1.000 siswa", "Semua fitur Basic", "WhatsApp integration", "Gamifikasi", "Approval workflow", "Advanced report", "Custom branding"] },
    { name: "ENTERPRISE", price: "Hubungi kami", items: ["Siswa unlimited", "Multi cabang", "Custom domain", "Custom integration", "SLA", "Dedicated support"] },
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-bold">Harga</h1>
        <p className="mt-2 text-muted">Pricing dapat diubah dari Super Admin. Trial PRO 14 hari tersedia.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {plans.map((p) => (
            <Card key={p.name} className={p.name === "PRO" ? "ring-2 ring-primary" : ""}>
              <p className="text-sm font-semibold text-primary">{p.name}</p>
              <p className="mt-2 text-2xl font-bold">{p.price}</p>
              <ul className="mt-4 space-y-1 text-sm text-muted">
                {p.items.map((i) => <li key={i}>• {i}</li>)}
              </ul>
              <Button href="/register-school" className="mt-5 w-full" variant={p.name === "PRO" ? "primary" : "secondary"}>
                Pilih {p.name}
              </Button>
            </Card>
          ))}
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
