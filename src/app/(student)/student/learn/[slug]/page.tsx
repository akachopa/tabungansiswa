import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { actionCompleteLesson } from "@/app/actions";
import { Button, Card, asFormAction} from "@/components/ui";

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await requirePage({ roles: ["student", "school_admin"] });
  const { slug } = await params;
  const lesson = await prisma.literacyLesson.findUnique({ where: { slug } });
  if (!lesson) notFound();
  const student = await prisma.student.findFirst({ where: { userId: session.userId } });
  const quiz = JSON.parse(lesson.quiz || "[]") as { q: string; a: string[] }[];
  return (
    <div>
      <p className="text-xs uppercase text-primary">{lesson.category}</p>
      <h1 className="text-2xl font-bold">{lesson.title}</h1>
      <Card className="mt-4 whitespace-pre-line text-sm">{lesson.content}</Card>
      {quiz.length ? (
        <Card className="mt-4">
          <h2 className="font-semibold">Kuis singkat</h2>
          {quiz.map((item) => (
            <div key={item.q} className="mt-3">
              <p>{item.q}</p>
              <ul className="mt-1 text-sm text-muted">
                {item.a.map((x) => <li key={x}>• {x}</li>)}
              </ul>
            </div>
          ))}
        </Card>
      ) : null}
      {student ? (
        <form className="mt-4" action={asFormAction(actionCompleteLesson.bind(null, lesson.id, student.id, 100))}>
          <Button type="submit">Saya sudah belajar (+20 XP)</Button>
        </form>
      ) : null}
    </div>
  );
}
