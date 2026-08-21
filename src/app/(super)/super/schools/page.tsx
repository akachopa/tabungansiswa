import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { actionChangePlan, actionSuperSchoolStatus } from "@/app/actions";
import { Button, PageHeader, Table, Td, Th, asFormAction} from "@/components/ui";

export default async function SuperSchools() {
  await requirePage({ roles: ["super_admin"] });
  const schools = await prisma.school.findMany({
    include: {
      subscription: { include: { plan: true } },
      _count: { select: { students: true, users: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  const plans = await prisma.plan.findMany();
  return (
    <div>
      <PageHeader title="Kelola Sekolah" />
      <Table>
        <thead>
          <tr>
            <Th>Nama</Th><Th>Slug</Th><Th>NPSN</Th><Th>Paket</Th><Th>Status</Th><Th>Siswa</Th><Th>User</Th><Th>Aksi</Th>
          </tr>
        </thead>
        <tbody>
          {schools.map((s) => (
            <tr key={s.id}>
              <Td><a className="text-primary" href={`/super/schools/${s.id}`}>{s.name}</a></Td>
              <Td>{s.slug}</Td>
              <Td>{s.npsn}</Td>
              <Td>{s.subscription?.plan.code}</Td>
              <Td>{s.status}</Td>
              <Td>{s._count.students}</Td>
              <Td>{s._count.users}</Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  <form action={asFormAction(actionSuperSchoolStatus)}>
                    <input type="hidden" name="school_id" value={s.id} />
                    <input type="hidden" name="status" value={s.status === "suspended" ? "active" : "suspended"} />
                    <Button type="submit" variant="secondary">{s.status === "suspended" ? "Aktifkan" : "Suspend"}</Button>
                  </form>
                  <form action={asFormAction(actionChangePlan)} className="flex gap-1">
                    <input type="hidden" name="school_id" value={s.id} />
                    <select name="plan_code" className="rounded-lg border px-2 text-sm">
                      {plans.map((p) => <option key={p.code} value={p.code}>{p.code}</option>)}
                    </select>
                    <Button type="submit" variant="ghost">Ubah</Button>
                  </form>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
