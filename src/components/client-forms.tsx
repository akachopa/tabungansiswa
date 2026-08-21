"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  actionBulkDeposit,
  actionCreateDeposit,
  actionImportStudents,
  actionLogin,
  actionOnboarding,
  actionReceiveHandover,
  actionRegisterSchool,
  actionRequestWithdrawal,
} from "@/app/actions";
import { Alert, Button, Card, Field, inputClass } from "./ui";
import { formatRupiah } from "@/lib/format";

function formError(state: { ok?: boolean; error?: string } | null) {
  return state && state.ok === false ? state.error : null;
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => actionLogin(fd), null as Awaited<ReturnType<typeof actionLogin>> | null);
  return (
    <form action={action} className="space-y-4">
      {formError(state) ? <Alert>{formError(state)}</Alert> : null}
      <input type="hidden" name="next" value={next || ""} />
      <Field label="Email">
        <input className={inputClass} name="email" type="email" required autoComplete="email" />
      </Field>
      <Field label="Kata sandi">
        <input className={inputClass} name="password" type="password" required autoComplete="current-password" />
      </Field>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Masuk..." : "Masuk"}
      </Button>
    </form>
  );
}

export function RegisterForm({ plans }: { plans: { code: string; name: string; priceMonthly: number }[] }) {
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => actionRegisterSchool(fd), null as Awaited<ReturnType<typeof actionRegisterSchool>> | null);
  return (
    <form action={action} className="space-y-6">
      {formError(state) ? <Alert>{formError(state)}</Alert> : null}
      <section className="space-y-3">
        <h2 className="font-semibold text-teal-950">Data Sekolah</h2>
        <Field label="Nama sekolah"><input className={inputClass} name="school_name" required /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="NPSN"><input className={inputClass} name="npsn" /></Field>
          <Field label="Jenjang">
            <select className={inputClass} name="education_level" defaultValue="SD">
              {["SD", "SMP", "SMA", "SMK", "MI", "MTs"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="Status sekolah">
            <select className={inputClass} name="school_status" defaultValue="Swasta">
              <option>Negeri</option>
              <option>Swasta</option>
            </select>
          </Field>
          <Field label="Provinsi"><input className={inputClass} name="province" defaultValue="Bengkulu" /></Field>
          <Field label="Kabupaten/Kota"><input className={inputClass} name="city" /></Field>
          <Field label="Kecamatan"><input className={inputClass} name="district" /></Field>
        </div>
        <Field label="Alamat"><textarea className={inputClass} name="address" rows={2} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Telepon sekolah"><input className={inputClass} name="school_phone" /></Field>
          <Field label="Email sekolah"><input className={inputClass} name="school_email" type="email" /></Field>
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold text-teal-950">Administrator</h2>
        <Field label="Nama lengkap"><input className={inputClass} name="admin_name" required /></Field>
        <Field label="Email"><input className={inputClass} name="admin_email" type="email" required /></Field>
        <Field label="Nomor WhatsApp"><input className={inputClass} name="admin_phone" /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Kata sandi"><input className={inputClass} name="password" type="password" required minLength={8} /></Field>
          <Field label="Konfirmasi kata sandi"><input className={inputClass} name="password_confirm" type="password" required /></Field>
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold text-teal-950">Paket berlangganan</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {plans.map((p) => (
            <label key={p.code} className="flex cursor-pointer items-start gap-3 rounded-xl border border-teal-200 p-3">
              <input type="radio" name="plan_code" value={p.code} defaultChecked={p.code === "free"} className="mt-1" />
              <span>
                <strong>{p.name}</strong>
                <span className="block text-sm text-muted">{p.priceMonthly === 0 ? "Gratis" : `Rp${p.priceMonthly.toLocaleString("id-ID")}/bulan`}</span>
              </span>
            </label>
          ))}
        </div>
        <Field label="Kode referral (opsional)"><input className={inputClass} name="referral_code" /></Field>
      </section>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="agree" className="mt-1" required />
        <span>Saya menyetujui Syarat & Ketentuan serta Kebijakan Privasi.</span>
      </label>
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "Mendaftarkan..." : "Daftarkan Sekolah"}</Button>
    </form>
  );
}

export function OnboardingForm({ step, children }: { step: number; children: React.ReactNode }) {
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => actionOnboarding(step, fd), null as Awaited<ReturnType<typeof actionOnboarding>> | null);
  return (
    <form action={action} className="space-y-4">
      {formError(state) ? <Alert>{formError(state)}</Alert> : null}
      {children}
      <Button type="submit" disabled={pending}>{pending ? "Menyimpan..." : step === 7 ? "Mulai Menggunakan Aplikasi" : "Lanjut"}</Button>
    </form>
  );
}

export function DepositForm({
  students,
}: {
  students: { id: number; name: string; nis: string | null; className: string | null; balance: number }[];
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<(typeof students)[0] | null>(null);
  const [amount, setAmount] = useState(10000);
  const [confirm, setConfirm] = useState(false);
  const [idempotencyKey] = useState(() => `ui-${crypto.randomUUID()}`);
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => actionCreateDeposit(fd), null as Awaited<ReturnType<typeof actionCreateDeposit>> | null);
  const filtered = students.filter((s) => `${s.name} ${s.nis} ${s.className}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8);
  const saved = Boolean(state && "ok" in state && state.ok);
  const showConfirm = confirm && selected && !saved;

  return (
    <div className="space-y-4">
      {saved ? (
        <Alert tone="green">Setoran tersimpan. Ref {state && "reference" in state ? state.reference : ""}{state && "duplicate" in state && state.duplicate ? " (idempotent, tidak diduplikasi)" : ""}.</Alert>
      ) : null}
      {formError(state) ? <Alert>{formError(state)}</Alert> : null}
      <Field label="Cari siswa">
        <input className={inputClass} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nama / NIS" />
      </Field>
      {!selected ? (
        <div className="space-y-2">
          {filtered.map((s) => (
            <button key={s.id} type="button" onClick={() => setSelected(s)} className="flex w-full items-center justify-between rounded-xl border border-teal-100 bg-white px-3 py-3 text-left hover:border-primary">
              <span>
                <strong>{s.name}</strong>
                <span className="block text-xs text-muted">{s.nis} · {s.className || "Tanpa kelas"}</span>
              </span>
              <span className="text-sm font-semibold">{formatRupiah(s.balance)}</span>
            </button>
          ))}
        </div>
      ) : (
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold">{selected.name}</p>
              <p className="text-sm text-muted">{selected.className} · Saldo {formatRupiah(selected.balance)}</p>
            </div>
            <Button variant="ghost" onClick={() => setSelected(null)}>Ganti</Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {[2000, 5000, 10000, 20000, 50000].map((n) => (
              <button key={n} type="button" onClick={() => setAmount(n)} className={`min-h-11 rounded-xl px-3 text-sm font-semibold ${amount === n ? "bg-primary text-white" : "bg-teal-50 text-teal-900"}`}>
                {formatRupiah(n)}
              </button>
            ))}
          </div>
          <Field label="Nominal" hint="Gunakan angka penuh, contoh 10000">
            <input className={inputClass} type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
          </Field>
          <Button className="mt-4 w-full" onClick={() => setConfirm(true)}>Lanjut konfirmasi</Button>
        </Card>
      )}

      {showConfirm && selected ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <Card className="w-full max-w-md">
            <h2 className="text-lg font-bold">Konfirmasi Setoran</h2>
            <p className="mt-2 text-sm">{selected.name} · {selected.className}</p>
            <p className="mt-3 text-2xl font-bold">{formatRupiah(amount)}</p>
            <p className="text-sm text-muted">Saldo setelah transaksi {formatRupiah(selected.balance + amount)}</p>
            <form action={action} className="mt-5 space-y-3">
              <input type="hidden" name="student_id" value={selected.id} />
              <input type="hidden" name="amount" value={amount} />
              <input type="hidden" name="idempotency_key" value={idempotencyKey} />
              <Field label="Tanggal"><input className={inputClass} type="date" name="transaction_date" defaultValue={today} /></Field>
              <Field label="Catatan"><input className={inputClass} name="notes" /></Field>
              <div className="flex gap-2">
                <Button variant="secondary" type="button" onClick={() => setConfirm(false)}>Batal</Button>
                <Button type="submit" disabled={pending}>{pending ? "Menyimpan..." : "Simpan Setoran"}</Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}

export function BulkDepositForm({
  classes,
  students,
}: {
  classes: { id: number; name: string }[];
  students: { id: number; name: string; classId: number | null; balance: number }[];
}) {
  const [classId, setClassId] = useState(classes[0]?.id ?? 0);
  const [amounts, setAmounts] = useState<Record<number, number>>({});
  const [idempotencyKey] = useState(() => `bulk-${crypto.randomUUID()}`);
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const list = students.filter((s) => s.classId === classId);
  const total = list.reduce((s, st) => s + (amounts[st.id] || 0), 0);
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => actionBulkDeposit(fd), null as Awaited<ReturnType<typeof actionBulkDeposit>> | null);

  return (
    <form action={action} className="space-y-4">
      {state && "ok" in state && state.ok ? <Alert tone="green">{state.count} setoran tersimpan. Total {formatRupiah(state.total)}.</Alert> : null}
      {formError(state) ? <Alert>{formError(state)}</Alert> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Kelas">
          <select className={inputClass} value={classId} onChange={(e) => setClassId(Number(e.target.value))}>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Tanggal">
          <input className={inputClass} type="date" name="transaction_date" defaultValue={today} />
        </Field>
      </div>
      <input type="hidden" name="items" value={JSON.stringify(list.map((s) => ({ studentId: s.id, amount: amounts[s.id] || 0 })))} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      <Card className="p-0">
        {list.map((s) => (
          <div key={s.id} className="flex items-center justify-between gap-3 border-t border-teal-50 px-4 py-3 first:border-0">
            <div>
              <p className="font-medium">{s.name}</p>
              <p className="text-xs text-muted">Saldo {formatRupiah(s.balance)}</p>
            </div>
            <input
              className={`${inputClass} w-32`}
              type="number"
              min={0}
              placeholder="0"
              value={amounts[s.id] || ""}
              onChange={(e) => setAmounts((m) => ({ ...m, [s.id]: Number(e.target.value) }))}
            />
          </div>
        ))}
      </Card>
      <div className="flex items-center justify-between">
        <p className="font-semibold">Total: {formatRupiah(total)}</p>
        <Button type="submit" disabled={pending || total <= 0}>{pending ? "Menyimpan..." : "Simpan Semua"}</Button>
      </div>
    </form>
  );
}

export function ScanForm({
  students,
}: {
  students: { id: number; name: string; qrToken: string; className: string | null; balance: number }[];
}) {
  const [token, setToken] = useState("");
  const found = students.find((s) => s.qrToken === token.trim() || s.id === Number(token));
  return (
    <div className="space-y-4">
      <Field label="Kode QR siswa / ID">
        <input className={inputClass} value={token} onChange={(e) => setToken(e.target.value)} placeholder="Tempel token QR atau scan" />
      </Field>
      {found ? (
        <DepositForm students={[{ id: found.id, name: found.name, nis: null, className: found.className, balance: found.balance }]} />
      ) : token ? (
        <Alert>Siswa tidak ditemukan. Pastikan QR berisi identifier aman, bukan data sensitif.</Alert>
      ) : (
        <p className="text-sm text-muted">Arahkan kamera / masukkan token QR siswa, lalu masukkan nominal.</p>
      )}
    </div>
  );
}

export function ImportForm() {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => actionImportStudents(fd), null as Awaited<ReturnType<typeof actionImportStudents>> | null);

  function onFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text.split(/\r?\n/).filter(Boolean);
      if (!lines.length) return;
      const headers = lines[0].split(/[,;\t]/).map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
      const parsed = lines.slice(1).map((line) => {
        const cols = line.split(/[,;\t]/);
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => { obj[h] = (cols[i] || "").trim(); });
        return obj;
      });
      setRows(parsed);
    };
    reader.readAsText(file);
  }

  return (
    <form action={action} className="space-y-4">
      {state && "ok" in state && state.ok ? <Alert tone="green">{state.success} baris berhasil. {(state.errors ?? []).length} error.</Alert> : null}
      {formError(state) ? <Alert>{formError(state)}</Alert> : null}
      <Field label="Unggah CSV" hint="Kolom: NIS, NISN, Nama, JK, Kelas, Orang Tua, WhatsApp, Saldo Awal">
        <input className={inputClass} type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      </Field>
      <input type="hidden" name="rows" value={JSON.stringify(rows)} />
      {rows.length ? (
        <Card>
          <p className="mb-2 text-sm font-medium">Preview {rows.length} baris</p>
          <div className="max-h-64 overflow-auto text-xs">
            <pre>{JSON.stringify(rows.slice(0, 8), null, 2)}</pre>
          </div>
          <Button className="mt-3" type="submit" disabled={pending}>{pending ? "Mengimpor..." : "Konfirmasi Import"}</Button>
        </Card>
      ) : null}
    </form>
  );
}

export function ReceiveForm({ id, systemAmount }: { id: number; systemAmount: number }) {
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => actionReceiveHandover(fd), null as Awaited<ReturnType<typeof actionReceiveHandover>> | null);
  return (
    <form action={action} className="flex flex-col gap-2 sm:flex-row sm:items-end">
      {formError(state) ? <Alert>{formError(state)}</Alert> : null}
      <input type="hidden" name="reconciliation_id" value={id} />
      <Field label="Jumlah diterima">
        <input className={inputClass} name="received_amount" defaultValue={systemAmount} />
      </Field>
      <Field label="Alasan jika selisih">
        <input className={inputClass} name="reason" />
      </Field>
      <Button type="submit" disabled={pending}>Terima</Button>
    </form>
  );
}

export function ParentWithdrawForm({ kids }: { kids: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => actionRequestWithdrawal(fd), null as Awaited<ReturnType<typeof actionRequestWithdrawal>> | null);
  return (
    <form action={action} className="space-y-3">
      {state && "ok" in state && state.ok ? <Alert tone="green">Pengajuan penarikan terkirim.</Alert> : null}
      {formError(state) ? <Alert>{formError(state)}</Alert> : null}
      <Field label="Anak">
        <select className={inputClass} name="student_id">
          {kids.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Nominal"><input className={inputClass} name="amount" required /></Field>
      <Field label="Alasan"><input className={inputClass} name="reason" /></Field>
      <Button type="submit" disabled={pending}>Ajukan Penarikan</Button>
    </form>
  );
}

export function SearchPalette({ schoolId }: { schoolId: number | null }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<{ href: string; title: string; subtitle: string }[]>([]);
  const router = useRouter();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open || !q || !schoolId) return;
    const t = setTimeout(async () => {
      const res = await fetch(`/api/v1/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const json = await res.json();
        setItems(json.data ?? json);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [q, open, schoolId]);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="hidden min-h-10 flex-1 rounded-xl border border-teal-200 bg-teal-50/50 px-3 text-left text-sm text-muted md:block">
        Cari siswa, NIS, transaksi… ⌘K
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 p-4" onClick={() => setOpen(false)}>
      <div className="mx-auto max-w-lg" onClick={(e) => e.stopPropagation()}>
        <input autoFocus className={inputClass} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari…" />
        <Card className="mt-2 p-0">
          {items.map((item) => (
            <button
              key={item.href}
              className="block w-full px-4 py-3 text-left hover:bg-teal-50"
              onClick={() => { router.push(item.href); setOpen(false); }}
            >
              <p className="font-medium">{item.title}</p>
              <p className="text-xs text-muted">{item.subtitle}</p>
            </button>
          ))}
          {!items.length ? <p className="px-4 py-6 text-sm text-muted">Ketik untuk mencari.</p> : null}
        </Card>
      </div>
    </div>
  );
}

export function SubmitButton({ children }: { children: React.ReactNode }) {
  const [pending, start] = useTransition();
  return (
    <Button type="submit" disabled={pending} onClick={() => start(() => undefined)}>
      {pending ? "Menyimpan..." : children}
    </Button>
  );
}

export function useQuickAmounts() {
  return useMemo(() => [2000, 5000, 10000, 20000, 50000], []);
}
