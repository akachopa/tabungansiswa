import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatRupiah } from "@/lib/format";
import { Badge, Button, Card, PageHeader } from "@/components/ui";

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireSchoolPage();
  const { id } = await params;
  const student = await prisma.student.findFirst({
    where: { id: Number(id), schoolId: session.schoolId! },
    include: {
      class: true,
      account: true,
      parents: { include: { parent: true } },
      goals: true,
      badges: { include: { badge: true } },
    },
  });
  if (!student) notFound();
  return (
    <div>
      <PageHeader
        title={student.name}
        subtitle={`${student.nis ?? ""} · ${student.class?.name ?? ""}`}
        actions={
          <>
            <Button href={`/students/${student.id}/savings-book`}>Buku Tabungan</Button>
            <Button href={`/deposits/create?student=${student.id}`} variant="secondary">Setoran</Button>
          </>
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Saldo</p>
          <p className="text-3xl font-bold">{formatRupiah(student.account?.balance ?? 0)}</p>
          <p className="mt-2 text-sm">Rek {student.account?.accountNumber}</p>
          <Badge>{student.status}</Badge>
        </Card>
        <Card>
          <p className="font-semibold">QR Siswa</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="QR siswa" className="mt-3 h-40 w-40" src={`/api/qr/${student.qrToken}`} />
          <p className="mt-2 break-all text-xs text-muted">{student.qrToken}</p>
        </Card>
        <Card>
          <p className="font-semibold">Orang tua</p>
          <ul className="mt-2 text-sm">
            {student.parents.map((p) => (
              <li key={p.id}>{p.parent.name} · {p.relationship} · {p.parent.phone}</li>
            ))}
          </ul>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <p className="font-semibold">Target</p>
          {student.goals.map((g) => (
            <p key={g.id} className="mt-2 text-sm">{g.title} · {formatRupiah(g.currentAmount)} / {formatRupiah(g.targetAmount)}</p>
          ))}
        </Card>
        <Card>
          <p className="font-semibold">Badge</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {student.badges.map((b) => <Badge key={b.id}>{b.badge.name}</Badge>)}
          </div>
        </Card>
      </div>
    </div>
  );
}
