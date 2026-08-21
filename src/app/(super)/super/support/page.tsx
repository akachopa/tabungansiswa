import { prisma } from "@/lib/prisma";
import { requirePage } from "@/lib/guard";
import { PageHeader, Table, Td, Th } from "@/components/ui";

export default async function SuperSupport() {
  await requirePage({ roles: ["super_admin"] });
  const tickets = await prisma.supportTicket.findMany({ include: { school: true }, orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageHeader title="Support" />
      <Table>
        <thead><tr><Th>Waktu</Th><Th>Nama</Th><Th>Subjek</Th><Th>Status</Th><Th>Sekolah</Th></tr></thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t.id}>
              <Td>{t.createdAt.toLocaleDateString("id-ID")}</Td>
              <Td>{t.name}<div className="text-xs">{t.email}</div></Td>
              <Td>{t.subject}<div className="text-xs text-muted">{t.message}</div></Td>
              <Td>{t.status}</Td>
              <Td>{t.school?.name}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
