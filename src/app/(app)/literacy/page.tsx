import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { Card, PageHeader } from "@/components/ui";

export default async function LiteracyAdminPage() {
  await requireSchoolPage();
  const lessons = await prisma.literacyLesson.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageHeader title="Materi Literasi Finansial" />
      <div className="grid gap-4 md:grid-cols-2">
        {lessons.map((l) => (
          <Card key={l.id}>
            <p className="text-xs uppercase text-primary">{l.category}</p>
            <h2 className="font-semibold">{l.title}</h2>
            <p className="mt-2 text-sm text-muted">{l.summary}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
