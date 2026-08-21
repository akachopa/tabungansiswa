import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { Card } from "@/components/ui";

export default async function StudentLearn() {
  await requirePage({ roles: ["student", "school_admin"] });
  const lessons = await prisma.literacyLesson.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">Belajar</h1>
      {lessons.map((l) => (
        <Link key={l.id} href={`/student/learn/${l.slug}`}>
          <Card>
            <p className="text-xs uppercase text-primary">{l.category}</p>
            <p className="font-semibold">{l.title}</p>
            <p className="text-sm text-muted">{l.summary}</p>
          </Card>
        </Link>
      ))}
    </div>
  );
}
