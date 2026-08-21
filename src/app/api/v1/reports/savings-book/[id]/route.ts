import { prisma } from "@/lib/prisma";
import { csvResponse, jsonFail, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const { id } = await params;
  const student = await prisma.student.findFirst({
    where: { id: Number(id), schoolId },
    include: { transactions: { orderBy: { transactionDate: "asc" } }, class: true },
  });
  if (!student) return jsonFail("Tidak ditemukan", 404);
  const rows = student.transactions.map((t) => [
    t.transactionDate,
    t.referenceNumber,
    t.notes || t.type,
    t.direction === "credit" ? t.amount : "",
    t.direction === "debit" ? t.amount : "",
    t.balanceAfter,
  ]);
  return csvResponse(`buku-tabungan-${student.nis || student.id}.csv`, ["Tanggal", "Referensi", "Keterangan", "Masuk", "Keluar", "Saldo"], rows);
}
