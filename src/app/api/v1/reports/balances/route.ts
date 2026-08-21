import { prisma } from "@/lib/prisma";
import { csvResponse, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";

export async function GET(req: Request) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const students = await prisma.student.findMany({
    where: { schoolId },
    include: { class: true, account: true, transactions: true },
  });
  const rows = students.map((s) => [
    s.nis ?? "",
    s.name,
    s.class?.name ?? "",
    s.transactions.filter((t) => t.type === "deposit").reduce((a, t) => a + t.amount, 0),
    s.transactions.filter((t) => t.type === "withdrawal").reduce((a, t) => a + t.amount, 0),
    s.account?.balance ?? 0,
  ]);
  const url = new URL(req.url);
  if (url.searchParams.get("format") === "csv") {
    return csvResponse("saldo-siswa.csv", ["NIS", "Nama", "Kelas", "Total Setoran", "Total Penarikan", "Saldo"], rows);
  }
  return jsonOk(rows.map((r) => ({ nis: r[0], name: r[1], className: r[2], deposit: r[3], withdrawal: r[4], balance: r[5] })));
}
