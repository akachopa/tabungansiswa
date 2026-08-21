import { prisma } from "@/lib/prisma";
import { csvResponse, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";
import { todayISO } from "@/lib/format";

export async function GET(req: Request) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const month = todayISO().slice(0, 7);
  const classes = await prisma.schoolClass.findMany({
    where: { schoolId },
    include: { students: { include: { account: true, transactions: { where: { transactionDate: { startsWith: month } } } } } },
  });
  const rows = classes.map((c) => [
    c.name,
    c.students.length,
    c.students.reduce((s, st) => s + (st.account?.balance ?? 0), 0),
    c.students.flatMap((s) => s.transactions).filter((t) => t.type === "deposit").reduce((a, t) => a + t.amount, 0),
    c.students.flatMap((s) => s.transactions).filter((t) => t.type === "withdrawal").reduce((a, t) => a + t.amount, 0),
  ]);
  if (new URL(req.url).searchParams.get("format") === "csv") {
    return csvResponse("kelas.csv", ["Kelas", "Jumlah siswa", "Total saldo", "Setoran periode", "Penarikan periode"], rows);
  }
  return jsonOk(rows);
}
