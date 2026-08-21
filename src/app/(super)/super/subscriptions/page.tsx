import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { PageHeader, Table, Td, Th } from "@/components/ui";

export default async function SuperSubs() {
  await requirePage({ roles: ["super_admin"] });
  const items = await prisma.subscription.findMany({ include: { school: true, plan: true } });
  return (
    <div>
      <PageHeader title="Subscription" />
      <Table>
        <thead><tr><Th>Sekolah</Th><Th>Paket</Th><Th>Status</Th><Th>Trial</Th><Th>Periode</Th></tr></thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id}>
              <Td>{s.school.name}</Td>
              <Td>{s.plan.code}</Td>
              <Td>{s.status}</Td>
              <Td>{s.trialEndsAt?.toLocaleDateString("id-ID")}</Td>
              <Td>{s.currentPeriodEnd?.toLocaleDateString("id-ID")}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
