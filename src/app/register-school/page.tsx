import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui";
import { PublicFooter, PublicHeader } from "@/components/shell";
import { RegisterForm } from "@/components/client-forms";

export default async function RegisterSchoolPage() {
  const plans = await prisma.plan.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <div className="mx-auto w-full max-w-3xl px-4 py-12">
        <Card>
          <h1 className="text-2xl font-bold">Daftar Sekolah</h1>
          <p className="mt-1 text-sm text-muted">Buat tenant sekolah baru, akun administrator, dan mulai onboarding.</p>
          <div className="mt-6">
            <RegisterForm plans={plans} />
          </div>
        </Card>
      </div>
      <PublicFooter />
    </div>
  );
}
