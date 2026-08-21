import { prisma } from "@/lib/prisma";
import { csvResponse, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";

export async function GET(req: Request) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const txs = await prisma.transaction.findMany({
    where: { schoolId },
    include: { student: { include: { class: true } }, createdBy: true },
    orderBy: { transactionDate: "desc" },
    take: 1000,
  });
  const rows = txs.map((t) => [
    t.transactionDate,
    t.referenceNumber,
    t.student.name,
    t.student.class?.name ?? "",
    t.type,
    t.amount,
    t.status,
    t.createdBy?.name ?? "",
  ]);
  if (new URL(req.url).searchParams.get("format") === "csv") {
    return csvResponse("transaksi.csv", ["Tanggal", "Ref", "Siswa", "Kelas", "Jenis", "Nominal", "Status", "Petugas"], rows);
  }
  return jsonOk(txs);
}
