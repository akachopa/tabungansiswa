import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { PageHeader } from "@/components/ui";
import { DepositForm } from "@/components/client-forms";

export default async function CreateDepositPage() {
  const session = await requireSchoolPage();
  const students = await prisma.student.findMany({
    where: { schoolId: session.schoolId!, status: "active" },
    include: { class: true, account: true },
    orderBy: { name: "asc" },
  });
  return (
    <div className="max-w-xl">
      <PageHeader title="Setoran Individual" subtitle="Cari siswa, masukkan nominal, konfirmasi." />
      <DepositForm
        students={students.map((s) => ({
          id: s.id,
          name: s.name,
          nis: s.nis,
          className: s.class?.name ?? null,
          balance: s.account?.balance ?? 0,
        }))}
      />
    </div>
  );
}
