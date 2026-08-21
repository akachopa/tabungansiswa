# Tabungan Siswa

SaaS multi-sekolah untuk mengelola tabungan siswa: setoran, penarikan, buku tabungan digital, rekonsiliasi guru–bendahara, laporan, portal orang tua/siswa, dan Super Admin.

## Menjalankan

```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Kata sandi semua akun demo: `Password123!`

| Email | Peran |
| --- | --- |
| super@tabungansiswa.id | Super Admin |
| ahmad.fauzan@sditalfalah.sch.id | Admin sekolah |
| rina@sditalfalah.sch.id | Guru |
| bendahara@sditalfalah.sch.id | Bendahara |
| nur.aisyah@example.com | Orang tua |
| alif@siswa.sditalfalah.sch.id | Siswa |

## Tes

```bash
npm test
```
