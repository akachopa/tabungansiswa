import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { PageHeader } from "@/components/ui";
import { ScanForm } from "@/components/client-forms";

export default async function ScanPage() {
  const session = await requireSchoolPage();
  const students = await prisma.student.findMany({
    where: { schoolId: session.schoolId!, status: "active" },
    include: { class: true, account: true },
  });
  return (
    <div className="max-w-xl">
      <PageHeader title="Scan QR Siswa" subtitle="QR hanya berisi identifier aman, bukan data sensitif." />
      <ScanForm
        students={students.map((s) => ({
          id: s.id,
          name: s.name,
          qrToken: s.qrToken,
          className: s.class?.name ?? null,
          balance: s.account?.balance ?? 0,
        }))}
      />
    </div>
  );
}
