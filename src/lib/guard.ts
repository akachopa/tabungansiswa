import { redirect } from "next/navigation";
import { getSession, type SessionUser } from "./auth";
import { hasPermission, homeForRoles } from "./permissions";

export async function requirePage(options?: { permission?: string; roles?: string[] }): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (options?.roles && !options.roles.some((r) => session.roles.includes(r))) {
    redirect(homeForRoles(session.roles));
  }
  if (options?.permission && !hasPermission(session.roles, options.permission)) {
    redirect(homeForRoles(session.roles));
  }
  return session;
}

export async function requireSchoolPage(options?: { permission?: string; roles?: string[] }) {
  const session = await requirePage(options);
  if (!session.schoolId) {
    if (session.roles.includes("super_admin")) redirect("/super");
    if (session.roles.includes("parent")) redirect("/parent");
    if (session.roles.includes("student")) redirect("/student");
    redirect("/login");
  }
  return session;
}
