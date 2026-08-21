import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah, todayISO } from "@/lib/format";
import { Button, Card, EmptyState, PageHeader, StatCard } from "@/components/ui";

export default async function DashboardPage() {
  const session = await requireSchoolPage();
  const schoolId = session.schoolId!;
  const today = todayISO();
  const month = today.slice(0, 7);

  const school = await prisma.school.findUnique({ where: { id: schoolId } });
  const [
    totalBalance,
    totalStudents,
    depositMonth,
    withdrawalMonth,
    txToday,
    unreconciled,
    recent,
    pendingWithdrawals,
    activity,
  ] = await Promise.all([
    prisma.savingsAccount.aggregate({ where: { schoolId }, _sum: { balance: true } }),
    prisma.student.count({ where: { schoolId, status: "active" } }),
    prisma.transaction.aggregate({
      where: { schoolId, type: "deposit", status: "completed", transactionDate: { startsWith: month } },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { schoolId, type: "withdrawal", status: "completed", transactionDate: { startsWith: month } },
      _sum: { amount: true },
    }),
    prisma.transaction.count({ where: { schoolId, transactionDate: today } }),
    prisma.transaction.aggregate({
      where: { schoolId, type: "deposit", handoverStatus: "pending", status: "completed" },
      _sum: { amount: true },
    }),
    prisma.transaction.findMany({
      where: { schoolId },
      include: { student: true, createdBy: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.withdrawal.findMany({
      where: { schoolId, status: "requested" },
      include: { student: true },
      take: 5,
    }),
    prisma.auditLog.findMany({
      where: { schoolId },
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const classAgg = await prisma.schoolClass.findMany({
    where: { schoolId },
    include: { students: { include: { account: true } } },
  });

  return (
    <div>
      <PageHeader
        title={`Selamat datang, ${school?.name}`}
        subtitle="Ringkasan tabungan siswa hari ini"
        actions={
          <>
            <Button href="/deposits/create">+ Setoran</Button>
            <Button href="/deposits/bulk" variant="secondary">Setoran Massal</Button>
            <Button href="/deposits/scan" variant="secondary">Scan QR</Button>
          </>
        }
      />
      {!school?.onboardingDone ? (
        <Card className="mb-6 border-amber-200 bg-amber-50">
          Selesaikan <Link className="font-semibold underline" href="/onboarding">onboarding sekolah</Link> agar data master lengkap.
        </Card>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Saldo Tabungan Siswa" value={formatRupiah(totalBalance._sum.balance ?? 0)} />
        <StatCard label="Jumlah Siswa" value={String(totalStudents)} />
        <StatCard label="Setoran Bulan Ini" value={formatRupiah(depositMonth._sum.amount ?? 0)} />
        <StatCard label="Penarikan Bulan Ini" value={formatRupiah(withdrawalMonth._sum.amount ?? 0)} />
        <StatCard label="Transaksi Hari Ini" value={String(txToday)} />
        <StatCard label="Belum Direkonsiliasi" value={formatRupiah(unreconciled._sum.amount ?? 0)} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Transaksi per kelas</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {classAgg.map((c) => (
              <li key={c.id} className="flex justify-between">
                <span>{c.name} · {c.students.length} siswa</span>
                <span className="font-medium">{formatRupiah(c.students.reduce((s, st) => s + (st.account?.balance ?? 0), 0))}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-semibold">Aktivitas terbaru</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {activity.map((a) => (
              <li key={a.id}>
                <span className="text-muted">{a.createdAt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</span>
                {" — "}
                {a.user?.name} {a.action} {a.entityType}
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Setoran terbaru</h2>
            <Link href="/deposits" className="text-sm text-primary">Lihat semua</Link>
          </div>
          {recent.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {recent.map((t) => (
                <li key={t.id} className="flex justify-between gap-3">
                  <span>{t.student.name} · {t.referenceNumber}</span>
                  <span className="font-medium">{t.direction === "credit" ? "+" : "-"}{formatRupiah(t.amount)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Belum ada transaksi hari ini." body="Mulai dengan mencatat setoran siswa pertama." action={<Button href="/deposits/create">+ Catat Setoran</Button>} />
          )}
        </Card>
        <Card>
          <h2 className="font-semibold">Penarikan menunggu approval</h2>
          {pendingWithdrawals.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {pendingWithdrawals.map((w) => (
                <li key={w.id} className="flex justify-between">
                  <span>{w.student.name}</span>
                  <Link href="/withdrawals" className="font-medium text-primary">{formatRupiah(w.amount)}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">Tidak ada penarikan menunggu.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
