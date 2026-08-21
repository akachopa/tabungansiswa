import Link from "next/link";
import { requireSchoolPage } from "@/lib/guard";
import { Card, PageHeader } from "@/components/ui";

export default async function ReportsIndex() {
  await requireSchoolPage();
  const items = [
    ["/reports/balances", "Laporan Saldo Siswa"],
    ["/reports/transactions", "Laporan Transaksi"],
    ["/reports/classes", "Laporan Per Kelas"],
    ["/reports/cash", "Laporan Kas"],
    ["/reports/reconciliation", "Laporan Rekonsiliasi"],
  ];
  return (
    <div>
      <PageHeader title="Laporan" />
      <div className="grid gap-4 md:grid-cols-2">
        {items.map(([href, label]) => (
          <Link key={href} href={href}>
            <Card className="hover:border-primary">{label}</Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
