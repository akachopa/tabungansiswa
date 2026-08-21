import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { Card } from "@/components/ui";

export default async function StudentProfile() {
  const session = await requirePage({ roles: ["student", "school_admin"] });
  const student = await prisma.student.findFirst({
    where: { userId: session.userId },
    include: { class: true },
  });
  return (
    <Card>
      <h1 className="text-xl font-bold">Profil</h1>
      <p className="mt-3">{student?.name}</p>
      <p className="text-sm text-muted">Kelas {student?.class?.name} · NIS {student?.nis}</p>
    </Card>
  );
}
