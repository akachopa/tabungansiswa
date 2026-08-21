import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionDecideWithdrawal, actionPayWithdrawal, actionRequestWithdrawal } from "@/app/actions";
import { formatRupiah } from "@/lib/format";
import { Badge, Button, Card, Field, PageHeader, Table, Td, Th, inputClass, asFormAction} from "@/components/ui";

const tone: Record<string, "amber" | "green" | "rose" | "slate" | "teal"> = {
  requested: "amber",
  approved: "teal",
  paid: "green",
  rejected: "rose",
  cancelled: "slate",
};

export default async function WithdrawalsPage() {
  const session = await requireSchoolPage();
  const schoolId = session.schoolId!;
  const [items, students] = await Promise.all([
    prisma.withdrawal.findMany({
      where: { schoolId },
      include: { student: { include: { class: true } }, requestedBy: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.student.findMany({ where: { schoolId, status: "active" }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageHeader title="Penarikan" subtitle="Alur: diajukan → disetujui → dibayar (saldo berkurang saat dibayar)." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Table>
            <thead><tr><Th>Siswa</Th><Th>Nominal</Th><Th>Alasan</Th><Th>Status</Th><Th></Th></tr></thead>
            <tbody>
              {items.map((w) => (
                <tr key={w.id}>
                  <Td>{w.student.name}<div className="text-xs text-muted">{w.student.class?.name}</div></Td>
                  <Td>{formatRupiah(w.amount)}</Td>
                  <Td>{w.reason}</Td>
                  <Td><Badge tone={tone[w.status] || "slate"}>{w.status}</Badge></Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      {w.status === "requested" ? (
                        <>
                          <form action={asFormAction(actionDecideWithdrawal)}>
                            <input type="hidden" name="withdrawal_id" value={w.id} />
                            <input type="hidden" name="decision" value="approved" />
                            <Button type="submit" variant="secondary">Setujui</Button>
                          </form>
                          <form action={asFormAction(actionDecideWithdrawal)}>
                            <input type="hidden" name="withdrawal_id" value={w.id} />
                            <input type="hidden" name="decision" value="rejected" />
                            <Button type="submit" variant="danger">Tolak</Button>
                          </form>
                        </>
                      ) : null}
                      {w.status === "approved" ? (
                        <form action={asFormAction(actionPayWithdrawal)}>
                          <input type="hidden" name="withdrawal_id" value={w.id} />
                          <Button type="submit">Bayar</Button>
                        </form>
                      ) : null}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        <Card>
          <h2 className="font-semibold">Ajukan penarikan</h2>
          <form action={asFormAction(actionRequestWithdrawal)} className="mt-3 space-y-3">
            <Field label="Siswa">
              <select className={inputClass} name="student_id">
                {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Nominal"><input className={inputClass} name="amount" required /></Field>
            <Field label="Alasan"><input className={inputClass} name="reason" /></Field>
            <Button type="submit">Ajukan</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
