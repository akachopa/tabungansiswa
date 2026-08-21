import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { actionSaveSettings } from "@/app/actions";
import { Button, Card, Field, PageHeader, inputClass, asFormAction} from "@/components/ui";

export default async function SettingsPage() {
  const session = await requireSchoolPage();
  const school = await prisma.school.findUnique({
    where: { id: session.schoolId! },
    include: { settings: true },
  });
  const s = school?.settings;
  return (
    <div className="max-w-2xl">
      <PageHeader title="Pengaturan Sekolah" />
      <Card>
        <form action={asFormAction(actionSaveSettings)} className="space-y-4">
          <h2 className="font-semibold">Umum</h2>
          <Field label="Nama sekolah"><input className={inputClass} name="name" defaultValue={school?.name} /></Field>
          <Field label="Alamat"><input className={inputClass} name="address" defaultValue={school?.address ?? ""} /></Field>
          <Field label="Telepon"><input className={inputClass} name="phone" defaultValue={school?.phone ?? ""} /></Field>
          <Field label="Email"><input className={inputClass} name="email" defaultValue={school?.email ?? ""} /></Field>
          <h2 className="font-semibold">Tabungan</h2>
          <Field label="Minimum setoran"><input className={inputClass} name="min_deposit" defaultValue={s?.minDeposit ?? 1000} /></Field>
          <Field label="Maksimum setoran"><input className={inputClass} name="max_deposit" defaultValue={s?.maxDeposit ?? 10000000} /></Field>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="allow_withdrawal" defaultChecked={s?.allowWithdrawal} /> Izinkan penarikan</label>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="withdrawal_approval" defaultChecked={s?.withdrawalApproval} /> Approval penarikan</label>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="require_parent_approval" defaultChecked={s?.requireParentApproval} /> Approval orang tua</label>
          <h2 className="font-semibold">Notifikasi & gamifikasi</h2>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="parent_notification" defaultChecked={s?.parentNotification} /> Notifikasi orang tua</label>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="enable_xp" defaultChecked={s?.enableXp} /> XP</label>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="enable_badge" defaultChecked={s?.enableBadge} /> Badge</label>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="enable_streak" defaultChecked={s?.enableStreak} /> Streak</label>
          <h2 className="font-semibold">Branding (Pro)</h2>
          <Field label="Nama aplikasi"><input className={inputClass} name="brand_name" defaultValue={school?.brandName ?? ""} /></Field>
          <Field label="Warna primer"><input className={inputClass} name="primary_color" defaultValue={school?.primaryColor ?? "#0f766e"} /></Field>
          <Field label="Footer bukti"><input className={inputClass} name="receipt_footer" defaultValue={school?.receiptFooter ?? ""} /></Field>
          <Button type="submit">Simpan pengaturan</Button>
        </form>
      </Card>
    </div>
  );
}
