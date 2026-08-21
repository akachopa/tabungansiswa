import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { formatDateTimeID } from "@/lib/format";
import { PageHeader, Table, Td, Th } from "@/components/ui";

export default async function AuditPage() {
  const session = await requireSchoolPage();
  const logs = await prisma.auditLog.findMany({
    where: { schoolId: session.schoolId! },
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <div>
      <PageHeader title="Audit Trail" subtitle="Login, transaksi, approval, rekonsiliasi, export, dan perubahan pengaturan." />
      <Table>
        <thead><tr><Th>Waktu</Th><Th>User</Th><Th>Aksi</Th><Th>Entitas</Th><Th>ID</Th></tr></thead>
        <tbody>
          {logs.map((l) => (
            <tr key={l.id}>
              <Td>{formatDateTimeID(l.createdAt)}</Td>
              <Td>{l.user?.name}</Td>
              <Td>{l.action}</Td>
              <Td>{l.entityType}</Td>
              <Td>{l.entityId}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
