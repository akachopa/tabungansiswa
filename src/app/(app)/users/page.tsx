import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionSaveUser } from "@/app/actions";
import { ROLE_LABEL } from "@/lib/permissions";
import { Button, Card, Field, PageHeader, Table, Td, Th, inputClass, asFormAction} from "@/components/ui";

export default async function UsersPage() {
  const session = await requireSchoolPage();
  const users = await prisma.user.findMany({
    where: { schoolId: session.schoolId! },
    include: { roles: { include: { role: true } } },
  });
  return (
    <div>
      <PageHeader title="User & Role" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Table>
            <thead><tr><Th>Nama</Th><Th>Email</Th><Th>Role</Th><Th>Status</Th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <Td>{u.name}</Td>
                  <Td>{u.email}</Td>
                  <Td>{u.roles.map((r) => ROLE_LABEL[r.role.name] || r.role.name).join(", ")}</Td>
                  <Td>{u.status}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        <Card>
          <h2 className="font-semibold">Tambah user</h2>
          <form action={asFormAction(actionSaveUser)} className="mt-3 space-y-3">
            <Field label="Nama"><input className={inputClass} name="name" required /></Field>
            <Field label="Email"><input className={inputClass} name="email" type="email" required /></Field>
            <Field label="Telepon"><input className={inputClass} name="phone" /></Field>
            <Field label="Role">
              <select className={inputClass} name="role">
                {["school_admin", "principal", "treasurer", "teacher"].map((r) => (
                  <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                ))}
              </select>
            </Field>
            <Field label="Kata sandi" hint="Default Password123! jika kosong"><input className={inputClass} name="password" /></Field>
            <Button type="submit">Simpan</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
