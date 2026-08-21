import { prisma } from "@/lib/prisma";
import { requireSchoolPage } from "@/lib/guard";
import { Card, PageHeader } from "@/components/ui";
import { OnboardingForm } from "@/components/client-forms";
import { inputClass, Field } from "@/components/ui";

export default async function OnboardingPage() {
  const session = await requireSchoolPage();
  const school = await prisma.school.findUnique({ where: { id: session.schoolId! } });
  const step = school?.onboardingDone ? 7 : school?.onboardingStep ?? 1;
  const titles = [
    "",
    "Profil Sekolah",
    "Tahun Ajaran",
    "Buat Kelas",
    "Tambahkan Guru",
    "Tambahkan Siswa",
    "Pengaturan Tabungan",
    "Selesai",
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Onboarding Sekolah" subtitle={`Langkah ${step} dari 7 — ${titles[step]}`} />
      <div className="mb-4 flex gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className={`h-2 flex-1 rounded-full ${i < step ? "bg-primary" : "bg-teal-100"}`} />
        ))}
      </div>
      <Card>
        {step === 1 && (
          <OnboardingForm step={1}>
            <Field label="Nama"><input className={inputClass} name="name" defaultValue={school?.name} /></Field>
            <Field label="Telepon"><input className={inputClass} name="phone" defaultValue={school?.phone ?? ""} /></Field>
            <Field label="Email"><input className={inputClass} name="email" defaultValue={school?.email ?? ""} /></Field>
            <Field label="Alamat"><textarea className={inputClass} name="address" defaultValue={school?.address ?? ""} /></Field>
          </OnboardingForm>
        )}
        {step === 2 && (
          <OnboardingForm step={2}>
            <Field label="Nama tahun ajaran"><input className={inputClass} name="name" defaultValue="2026/2027" /></Field>
            <Field label="Semester"><input className={inputClass} name="semester" type="number" defaultValue={1} /></Field>
            <Field label="Mulai"><input className={inputClass} type="date" name="start_date" defaultValue="2026-07-13" /></Field>
            <Field label="Selesai"><input className={inputClass} type="date" name="end_date" defaultValue="2026-12-19" /></Field>
          </OnboardingForm>
        )}
        {step === 3 && (
          <OnboardingForm step={3}>
            <Field label="Daftar kelas (satu baris atau pisahkan koma)" hint="Contoh: 1A, 1B, 2A, 2B">
              <textarea className={inputClass} name="classes" rows={5} defaultValue={"1A\n1B\n2A\n2B\n4A"} />
            </Field>
          </OnboardingForm>
        )}
        {step === 4 && (
          <OnboardingForm step={4}>
            <Field label="Nama guru"><input className={inputClass} name="name" /></Field>
            <Field label="NIP"><input className={inputClass} name="nip" /></Field>
            <Field label="Email (akun akan dibuat, sandi Password123!)"><input className={inputClass} name="email" /></Field>
            <Field label="Telepon"><input className={inputClass} name="phone" /></Field>
          </OnboardingForm>
        )}
        {step === 5 && (
          <OnboardingForm step={5}>
            <Field label="Nama siswa"><input className={inputClass} name="name" /></Field>
            <Field label="NIS"><input className={inputClass} name="nis" /></Field>
            <Field label="Jenis kelamin">
              <select className={inputClass} name="gender"><option value="L">L</option><option value="P">P</option></select>
            </Field>
            <Field label="Nama orang tua"><input className={inputClass} name="parent_name" /></Field>
            <Field label="WhatsApp orang tua"><input className={inputClass} name="parent_phone" /></Field>
          </OnboardingForm>
        )}
        {step === 6 && (
          <OnboardingForm step={6}>
            <Field label="Minimum setoran"><input className={inputClass} name="min_deposit" defaultValue="1000" /></Field>
            <Field label="Maksimum setoran"><input className={inputClass} name="max_deposit" defaultValue="10000000" /></Field>
            <label className="flex gap-2 text-sm"><input type="checkbox" name="allow_withdrawal" defaultChecked /> Izinkan penarikan</label>
            <label className="flex gap-2 text-sm"><input type="checkbox" name="withdrawal_approval" defaultChecked /> Butuh approval</label>
            <label className="flex gap-2 text-sm"><input type="checkbox" name="parent_notification" defaultChecked /> Notifikasi orang tua</label>
          </OnboardingForm>
        )}
        {step === 7 && (
          <OnboardingForm step={7}>
            <p>Sekolah siap digunakan. Guru dapat mulai mencatat setoran, bendahara melakukan rekonsiliasi, dan orang tua memantau saldo.</p>
          </OnboardingForm>
        )}
      </Card>
    </div>
  );
}
