import type { ReactNode } from "react";
import { AppShell } from "@/components/shell";
import { requireSchoolPage } from "@/lib/guard";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await requireSchoolPage();
  return <AppShell session={session}>{children}</AppShell>;
}
