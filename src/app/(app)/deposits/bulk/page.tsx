import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { PageHeader } from "@/components/ui";
import { BulkDepositForm } from "@/components/client-forms";

export default async function BulkDepositPage() {
  const session = await requireSchoolPage();
  const schoolId = session.schoolId!;
  const [classes, students] = await Promise.all([
    prisma.schoolClass.findMany({ where: { schoolId }, orderBy: { name: "asc" } }),
    prisma.student.findMany({
      where: { schoolId, status: "active" },
      include: { account: true },
      orderBy: { name: "asc" },
    }),
  ]);
  return (
    <div>
      <PageHeader title="Setoran Massal" subtitle="Satu halaman per kelas. Setiap siswa menghasilkan transaksi terpisah." />
      <BulkDepositForm
        classes={classes.map((c) => ({ id: c.id, name: c.name }))}
        students={students.map((s) => ({ id: s.id, name: s.name, classId: s.classId, balance: s.account?.balance ?? 0 }))}
      />
    </div>
  );
}
