import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionCreateGoal } from "@/app/actions";
import { formatRupiah, percent } from "@/lib/format";
import { Button, Card, Field, PageHeader, inputClass, asFormAction} from "@/components/ui";

export default async function GoalsPage() {
  const session = await requireSchoolPage();
  const [goals, students] = await Promise.all([
    prisma.savingsGoal.findMany({
      where: { schoolId: session.schoolId! },
      include: { student: true },
    }),
    prisma.student.findMany({ where: { schoolId: session.schoolId! } }),
  ]);
  return (
    <div>
      <PageHeader title="Target Tabungan" subtitle="Fokus kebiasaan, bukan leaderboard kekayaan." />
      <div className="grid gap-4 md:grid-cols-2">
        {goals.map((g) => (
          <Card key={g.id}>
            <p className="font-semibold">{g.title}</p>
            <p className="text-sm text-muted">{g.student.name}</p>
            <p className="mt-2">{formatRupiah(g.currentAmount)} / {formatRupiah(g.targetAmount)} ({percent(g.currentAmount, g.targetAmount)}%)</p>
            <div className="mt-2 h-2 rounded-full bg-teal-100">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${percent(g.currentAmount, g.targetAmount)}%` }} />
            </div>
          </Card>
        ))}
      </div>
      <Card className="mt-6 max-w-md">
        <h2 className="font-semibold">Tambah target</h2>
        <form action={asFormAction(actionCreateGoal)} className="mt-3 space-y-3">
          <Field label="Siswa">
            <select className={inputClass} name="student_id">
              {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Judul"><input className={inputClass} name="title" required /></Field>
          <Field label="Target"><input className={inputClass} name="target_amount" required /></Field>
          <Field label="Tanggal"><input className={inputClass} type="date" name="target_date" /></Field>
          <Button type="submit">Simpan</Button>
        </form>
      </Card>
    </div>
  );
}
