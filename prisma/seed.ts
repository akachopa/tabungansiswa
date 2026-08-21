import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const PASSWORD = "Password123!";

function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  await prisma.ledgerEntry.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.withdrawal.deleteMany();
  await prisma.reconciliation.deleteMany();
  await prisma.dailyClosing.deleteMany();
  await prisma.studentBadge.deleteMany();
  await prisma.xpEvent.deleteMany();
  await prisma.savingsGoal.deleteMany();
  await prisma.literacyProgress.deleteMany();
  await prisma.studentParent.deleteMany();
  await prisma.savingsAccount.deleteMany();
  await prisma.student.deleteMany();
  await prisma.parent.deleteMany();
  await prisma.schoolClass.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.academicYear.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.schoolSetting.deleteMany();
  await prisma.subscriptionUsage.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.idempotencyKey.deleteMany();
  await prisma.importBatch.deleteMany();
  await prisma.user.deleteMany();
  await prisma.school.deleteMany();
  await prisma.role.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.literacyLesson.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.featureFlag.deleteMany();
  await prisma.notificationTemplate.deleteMany();
  await prisma.coupon.deleteMany();

  const roles = await Promise.all(
    [
      ["super_admin", "Super Admin", "platform"],
      ["school_admin", "Admin Sekolah", "school"],
      ["principal", "Kepala Sekolah", "school"],
      ["treasurer", "Bendahara", "school"],
      ["teacher", "Guru", "school"],
      ["parent", "Orang Tua", "school"],
      ["student", "Siswa", "school"],
    ].map(([name, label, scope]) => prisma.role.create({ data: { name, label, scope } })),
  );
  const role = Object.fromEntries(roles.map((r) => [r.name, r]));

  const plans = await Promise.all([
    prisma.plan.create({
      data: {
        name: "FREE",
        code: "free",
        priceMonthly: 0,
        priceYearly: 0,
        maxStudents: 50,
        maxUsers: 2,
        features: JSON.stringify({ parent_portal: false, qr_student: false, gamification: false, bulk_deposit: false }),
        sortOrder: 1,
      },
    }),
    prisma.plan.create({
      data: {
        name: "BASIC",
        code: "basic",
        priceMonthly: 99000,
        priceYearly: 990000,
        maxStudents: 300,
        maxUsers: 50,
        features: JSON.stringify({ parent_portal: true, qr_student: true, bulk_deposit: true, advanced_report: false }),
        sortOrder: 2,
      },
    }),
    prisma.plan.create({
      data: {
        name: "PRO",
        code: "pro",
        priceMonthly: 199000,
        priceYearly: 1990000,
        maxStudents: 1000,
        maxUsers: 200,
        features: JSON.stringify({
          parent_portal: true,
          qr_student: true,
          gamification: true,
          whatsapp: true,
          advanced_report: true,
          custom_branding: true,
          bulk_deposit: true,
        }),
        sortOrder: 3,
      },
    }),
    prisma.plan.create({
      data: {
        name: "ENTERPRISE",
        code: "enterprise",
        priceMonthly: 0,
        priceYearly: 0,
        maxStudents: 0,
        maxUsers: 0,
        features: JSON.stringify({ parent_portal: true, qr_student: true, gamification: true, whatsapp: true, advanced_report: true, custom_branding: true }),
        sortOrder: 4,
      },
    }),
  ]);
  const plan = Object.fromEntries(plans.map((p) => [p.code, p]));

  await prisma.badge.createMany({
    data: [
      { code: "first_save", name: "Tabungan Pertama", description: "Setoran pertama" },
      { code: "streak_4", name: "Konsisten 4 Minggu", description: "Menabung 4 minggu berturut" },
      { code: "streak_8", name: "Konsisten 8 Minggu", description: "Menabung 8 minggu berturut" },
      { code: "first_goal", name: "Target Pertama", description: "Mencapai target" },
      { code: "rajin", name: "Rajin Menabung", description: "Konsisten menabung" },
      { code: "milestone_100k", name: "100K Milestone", description: "Saldo 100 ribu" },
      { code: "milestone_500k", name: "500K Milestone", description: "Saldo 500 ribu" },
      { code: "milestone_1m", name: "1 Juta Milestone", description: "Saldo 1 juta" },
    ],
  });

  await prisma.literacyLesson.createMany({
    data: [
      {
        slug: "menabung",
        category: "Menabung",
        title: "Kenapa kita menabung?",
        summary: "Menabung membantu mewujudkan impian kecil.",
        content: "Menabung artinya menyisihkan sebagian uang sekarang untuk kebutuhan nanti. Mulai dari nominal kecil pun tetap berharga.",
        quiz: JSON.stringify([{ q: "Menabung itu?", a: ["Menyisihkan uang untuk masa depan", "Menghabiskan semua uang jajan"] }]),
        sortOrder: 1,
      },
      {
        slug: "kebutuhan-keinginan",
        category: "Kebutuhan vs Keinginan",
        title: "Kebutuhan atau keinginan?",
        summary: "Buku sekolah vs mainan baru.",
        content: "Buku sekolah → Kebutuhan\nMainan baru → Keinginan\nMakan siang → Kebutuhan\nSkin game → Keinginan",
        quiz: JSON.stringify([{ q: "Skin game adalah?", a: ["Keinginan", "Kebutuhan"] }]),
        sortOrder: 2,
      },
      {
        slug: "uang-saku",
        category: "Mengatur Uang Saku",
        title: "Atur uang saku",
        summary: "Bagi: nabung, belanja, berbagi.",
        content: "Bagi uang saku menjadi tiga: tabungan, kebutuhan harian, dan berbagi. Tidak semua uang harus dibelanjakan hari ini.",
        quiz: "[]",
        sortOrder: 3,
      },
      {
        slug: "membuat-target",
        category: "Membuat Target",
        title: "Punya tujuan menabung",
        summary: "Target membuat menabung lebih semangat.",
        content: "Tulis barang yang ingin dibeli, hitung harganya, dan pecah menjadi setoran mingguan.",
        quiz: "[]",
        sortOrder: 4,
      },
      {
        slug: "belanja-bijak",
        category: "Belanja Bijak",
        title: "Belanja bijak",
        summary: "Tunggu dulu sebelum membeli.",
        content: "Tunggu 24 jam sebelum membeli barang keinginan. Jika masih ingin dan uang cukup, baru beli.",
        quiz: "[]",
        sortOrder: 5,
      },
      {
        slug: "berbagi",
        category: "Berbagi",
        title: "Berbagi itu bahagia",
        summary: "Sebagian kecil untuk orang lain.",
        content: "Menabung tidak berarti pelit. Sisihkan sebagian untuk berbagi sesuai kemampuan.",
        quiz: "[]",
        sortOrder: 6,
      },
      {
        slug: "mengenal-uang",
        category: "Mengenal Uang",
        title: "Mengenal uang rupiah",
        summary: "Nilai uang dan cara menjaganya.",
        content: "Uang punya nilai. Jaga bukti transaksi dan jangan menyerahkan uang tanpa catatan.",
        quiz: "[]",
        sortOrder: 7,
      },
    ],
  });

  const superUser = await prisma.user.create({
    data: {
      uuid: uid("usr"),
      name: "Super Admin",
      email: "super@tabungansiswa.id",
      passwordHash,
      emailVerifiedAt: new Date(),
      status: "active",
    },
  });
  await prisma.userRole.create({ data: { userId: superUser.id, roleId: role.super_admin.id } });

  await prisma.announcement.create({
    data: {
      title: "Selamat datang di Tabungan Siswa",
      body: "Gunakan data demo SDIT Al Falah untuk mencoba setoran, rekonsiliasi, dan portal orang tua.",
      target: "all",
    },
  });
  await prisma.notificationTemplate.createMany({
    data: [
      { event: "deposit_created", title: "Setoran baru", body: "{{name}} baru saja menabung {{amount}}. Saldo saat ini {{balance}}." },
      { event: "withdrawal_approved", title: "Penarikan disetujui", body: "Permintaan penarikan {{amount}} untuk {{name}} telah disetujui." },
      { event: "goal_reached", title: "Target tercapai", body: "Selamat! {{name}} berhasil mencapai target tabungannya." },
    ],
  });
  await prisma.featureFlag.createMany({
    data: [
      { key: "whatsapp", enabled: false },
      { key: "payment_gateway", enabled: false },
    ],
  });

  const schoolSpecs = [
    {
      name: "SDIT Al Falah Bengkulu",
      slug: "sdit-al-falah-bengkulu",
      npsn: "10700123",
      educationLevel: "SD",
      schoolStatus: "Swasta",
      province: "Bengkulu",
      city: "Kota Bengkulu",
      district: "Gading Cempaka",
      address: "Jl. Pendidikan No. 10, Kota Bengkulu",
      phone: "0736-555001",
      email: "admin@sditalfalah.sch.id",
      plan: "pro",
      status: "active",
      extraStudents: 40,
    },
    {
      name: "SMP Harapan Bangsa",
      slug: "smp-harapan-bangsa",
      npsn: "10700999",
      educationLevel: "SMP",
      schoolStatus: "Swasta",
      province: "Bengkulu",
      city: "Kota Bengkulu",
      district: "Ratu Agung",
      address: "Jl. Merdeka No. 5",
      phone: "0736-555002",
      email: "admin@smp-harapan.sch.id",
      plan: "basic",
      status: "active",
      extraStudents: 20,
    },
    {
      name: "SD Negeri 10 Bengkulu",
      slug: "sdn-10-bengkulu",
      npsn: "10700421",
      educationLevel: "SD",
      schoolStatus: "Negeri",
      province: "Bengkulu",
      city: "Kota Bengkulu",
      district: "Selebar",
      address: "Jl. Sekolah No. 10",
      phone: "0736-555003",
      email: "admin@sdn10.sch.id",
      plan: "free",
      status: "trial",
      extraStudents: 15,
    },
  ] as const;

  let firstSchoolId = 0;
  let alifId = 0;
  let rinaTeacherId = 0;
  let class4AId = 0;
  let treasurerUserId = 0;
  let parentUserId = 0;

  for (const spec of schoolSpecs) {
    const school = await prisma.school.create({
      data: {
        uuid: uid("sch"),
        name: spec.name,
        slug: spec.slug,
        npsn: spec.npsn,
        educationLevel: spec.educationLevel,
        schoolStatus: spec.schoolStatus,
        province: spec.province,
        city: spec.city,
        district: spec.district,
        address: spec.address,
        phone: spec.phone,
        email: spec.email,
        status: spec.status,
        onboardingDone: true,
        onboardingStep: 7,
        referralCode: spec.slug.slice(0, 8).toUpperCase(),
        timezone: "Asia/Jakarta",
        currency: "IDR",
      },
    });
    if (spec.slug === "sdit-al-falah-bengkulu") firstSchoolId = school.id;

    await prisma.schoolSetting.create({ data: { schoolId: school.id } });
    const trialEnds = new Date();
    trialEnds.setDate(trialEnds.getDate() + 14);
    await prisma.subscription.create({
      data: {
        schoolId: school.id,
        planId: plan[spec.plan].id,
        status: spec.status === "trial" ? "trial" : "active",
        trialEndsAt: spec.status === "trial" ? trialEnds : null,
        currentPeriodEnd: trialEnds,
      },
    });

    const domain = spec.email.split("@")[1];
    async function addUser(name: string, email: string, roleName: string, phone?: string) {
      const user = await prisma.user.create({
        data: {
          uuid: uid("usr"),
          schoolId: school.id,
          name,
          email,
          phone,
          passwordHash,
          emailVerifiedAt: new Date(),
        },
      });
      await prisma.userRole.create({ data: { userId: user.id, roleId: role[roleName].id, schoolId: school.id } });
      return user;
    }

    const admin = await addUser(
      spec.slug.includes("al-falah") ? "Ahmad Fauzan" : `Admin ${spec.name}`,
      spec.slug.includes("al-falah") ? "ahmad.fauzan@sditalfalah.sch.id" : `admin@${domain}`,
      "school_admin",
      "081234567890",
    );
    const principal = await addUser(`Kepala ${spec.name}`, `kepala@${domain}`, "principal");
    const treasurer = await addUser(
      spec.slug.includes("al-falah") ? "Siti Rahmawati" : `Bendahara ${spec.name}`,
      spec.slug.includes("al-falah") ? "bendahara@sditalfalah.sch.id" : `bendahara@${domain}`,
      "treasurer",
      "081273450003",
    );
    if (spec.slug.includes("al-falah")) treasurerUserId = treasurer.id;

    const year = await prisma.academicYear.create({
      data: {
        schoolId: school.id,
        name: "2026/2027",
        semester: 1,
        startDate: "2026-07-13",
        endDate: "2026-12-19",
        isActive: true,
      },
    });
    await prisma.academicYear.create({
      data: {
        schoolId: school.id,
        name: "2025/2026",
        semester: 2,
        startDate: "2026-01-05",
        endDate: "2026-06-20",
        isActive: false,
      },
    });

    const rina = await prisma.teacher.create({
      data: {
        schoolId: school.id,
        nip: "198901012020012001",
        name: spec.slug.includes("al-falah") ? "Rina Marlina, S.Pd." : `Wali ${spec.name}`,
        phone: "081273450001",
        email: spec.slug.includes("al-falah") ? "rina@sditalfalah.sch.id" : `guru1@${domain}`,
        userId: (
          await addUser(
            spec.slug.includes("al-falah") ? "Rina Marlina, S.Pd." : `Guru 1 ${spec.name}`,
            spec.slug.includes("al-falah") ? "rina@sditalfalah.sch.id" : `guru1@${domain}`,
            "teacher",
            "081273450001",
          )
        ).id,
      },
    });
    if (spec.slug.includes("al-falah")) rinaTeacherId = rina.id;
    await prisma.teacher.create({
      data: {
        schoolId: school.id,
        nip: "199002122021012002",
        name: spec.slug.includes("al-falah") ? "Dedi Kurniawan, S.Pd." : `Guru 2 ${spec.name}`,
        phone: "081273450002",
        email: `guru2@${domain}`,
        userId: (await addUser(`Guru 2 ${spec.name}`, `guru2@${domain}`, "teacher")).id,
      },
    });
    await prisma.teacher.create({
      data: {
        schoolId: school.id,
        name: spec.slug.includes("al-falah") ? "Siti Rahmawati" : `Bendahara ${spec.name}`,
        phone: "081273450003",
        email: treasurer.email,
        userId: treasurer.id,
      },
    });

    const classNames = spec.educationLevel === "SMP" ? ["7A", "7B", "8A", "8B", "9A"] : ["1A", "1B", "2B", "3A", "4A"];
    const classes = [];
    for (const name of classNames) {
      const cls = await prisma.schoolClass.create({
        data: {
          schoolId: school.id,
          academicYearId: year.id,
          name,
          grade: parseInt(name, 10) || 1,
          homeroomTeacherId: name.endsWith("A") || name === "4A" ? rina.id : null,
        },
      });
      classes.push(cls);
      if (spec.slug.includes("al-falah") && name === "4A") class4AId = cls.id;
    }

    const parentBudi = await prisma.parent.create({
      data: { schoolId: school.id, name: "Budi Rahman", phone: "081377770001", email: `budi@${domain}` },
    });
    const parentAisyahUser = await addUser(
      spec.slug.includes("al-falah") ? "Nur Aisyah" : `Ibu ${spec.name}`,
      spec.slug.includes("al-falah") ? "nur.aisyah@example.com" : `ortu@${domain}`,
      "parent",
      "081377770002",
    );
    const parentAisyah = await prisma.parent.create({
      data: {
        schoolId: school.id,
        name: spec.slug.includes("al-falah") ? "Nur Aisyah" : `Ibu ${spec.name}`,
        phone: "081377770002",
        email: parentAisyahUser.email,
        userId: parentAisyahUser.id,
      },
    });
    if (spec.slug.includes("al-falah")) parentUserId = parentAisyahUser.id;

    const named =
      spec.slug.includes("al-falah")
        ? [
            { nis: "260401", nisn: "0156789001", name: "Alif Rahman", gender: "L", parent: parentBudi, email: "alif@siswa.sditalfalah.sch.id" },
            { nis: "260402", nisn: "0156789002", name: "Aisyah Putri", gender: "P", parent: parentAisyah },
            { nis: "260403", nisn: "0156789003", name: "Fathir Akbar", gender: "L", parent: parentBudi },
            { nis: "260404", nisn: "0156789004", name: "Zahra Kamila", gender: "P", parent: parentAisyah },
            { nis: "260405", nisn: "0156789005", name: "Ahmad Rasyid", gender: "L", parent: parentBudi },
          ]
        : [];

    const targetClass = classes.find((c) => c.name === "4A") || classes[0];
    const createdStudents = [];
    for (const s of named) {
      const studentUser =
        "email" in s && s.email
          ? await addUser(s.name, s.email, "student")
          : null;
      const student = await prisma.student.create({
        data: {
          uuid: uid("std"),
          schoolId: school.id,
          classId: targetClass.id,
          nis: s.nis,
          nisn: s.nisn,
          name: s.name,
          gender: s.gender,
          qrToken: uid("qr"),
          userId: studentUser?.id,
        },
      });
      await prisma.savingsAccount.create({
        data: {
          schoolId: school.id,
          studentId: student.id,
          accountNumber: `TS-${String(student.id).padStart(6, "0")}`,
          balance: 0,
        },
      });
      await prisma.studentParent.create({
        data: { studentId: student.id, parentId: s.parent.id, relationship: "Orang Tua", isPrimary: true },
      });
      createdStudents.push(student);
      if (s.name === "Alif Rahman") alifId = student.id;
    }

    for (let i = 0; i < spec.extraStudents; i++) {
      const cls = classes[i % classes.length];
      const student = await prisma.student.create({
        data: {
          uuid: uid("std"),
          schoolId: school.id,
          classId: cls.id,
          nis: `${cls.grade}${String(100 + i)}`,
          name: `Siswa ${spec.name.split(" ")[0]} ${i + 1}`,
          gender: i % 2 === 0 ? "L" : "P",
          qrToken: uid("qr"),
        },
      });
      await prisma.savingsAccount.create({
        data: {
          schoolId: school.id,
          studentId: student.id,
          accountNumber: `TS-${String(student.id).padStart(6, "0")}`,
          balance: 0,
        },
      });
      createdStudents.push(student);
    }

    const allStudents = await prisma.student.findMany({ where: { schoolId: school.id }, include: { account: true } });
    let seq = 1;
    const openingBalances: Record<string, number> = {
      "Alif Rahman": 475000,
      "Aisyah Putri": 305000,
      "Fathir Akbar": 215000,
      "Zahra Kamila": 255000,
      "Ahmad Rasyid": 425000,
    };

    for (const st of allStudents) {
      const opening = openingBalances[st.name] ?? 50000 + (st.id % 15) * 5000;
      const date = "2026-08-01";
      const ref = `OPN-20260801-${String(seq++).padStart(6, "0")}`;
      await prisma.transaction.create({
        data: {
          uuid: uid("trx"),
          schoolId: school.id,
          savingsAccountId: st.account!.id,
          studentId: st.id,
          classId: st.classId,
          referenceNumber: ref,
          type: "opening_balance",
          amount: opening,
          direction: "credit",
          balanceBefore: 0,
          balanceAfter: opening,
          status: "completed",
          handoverStatus: "reconciled",
          transactionDate: date,
          createdById: admin.id,
          notes: "Saldo awal migrasi",
        },
      });
      await prisma.ledgerEntry.create({
        data: {
          schoolId: school.id,
          transactionId: (await prisma.transaction.findUnique({ where: { schoolId_referenceNumber: { schoolId: school.id, referenceNumber: ref } } }))!.id,
          accountId: st.account!.id,
          direction: "credit",
          amount: opening,
          balanceAfter: opening,
        },
      });
      await prisma.savingsAccount.update({ where: { id: st.account!.id }, data: { balance: opening } });
    }

    const depositSamples: Array<[string, number]> = spec.slug.includes("al-falah")
      ? [
          ["Alif Rahman", 10000],
          ["Aisyah Putri", 5000],
          ["Fathir Akbar", 10000],
          ["Zahra Kamila", 20000],
        ]
      : [];
    seq = 1;
    for (const [name, amount] of depositSamples) {
      const st = await prisma.student.findFirst({ where: { schoolId: school.id, name }, include: { account: true } });
      if (!st?.account) continue;
      const before = st.account.balance;
      const after = before + Number(amount);
      const ref = `DEP-20260819-${String(seq++).padStart(6, "0")}`;
      const trx = await prisma.transaction.create({
        data: {
          uuid: uid("trx"),
          schoolId: school.id,
          savingsAccountId: st.account.id,
          studentId: st.id,
          classId: st.classId,
          referenceNumber: ref,
          type: "deposit",
          amount: Number(amount),
          direction: "credit",
          balanceBefore: before,
          balanceAfter: after,
          status: "completed",
          handoverStatus: "pending",
          transactionDate: "2026-08-19",
          createdById: rina.userId,
          collectorUserId: rina.userId,
          notes: "Setoran",
        },
      });
      await prisma.ledgerEntry.create({
        data: { schoolId: school.id, transactionId: trx.id, accountId: st.account.id, direction: "credit", amount: Number(amount), balanceAfter: after },
      });
      await prisma.savingsAccount.update({ where: { id: st.account.id }, data: { balance: after } });
    }

    for (let i = 0; i < 25; i++) {
      const st = allStudents[i % allStudents.length];
      const acc = await prisma.savingsAccount.findUnique({ where: { studentId: st.id } });
      if (!acc) continue;
      const amount = [2000, 5000, 10000][i % 3];
      const after = acc.balance + amount;
      const day = String(10 + (i % 9)).padStart(2, "0");
      const trx = await prisma.transaction.create({
        data: {
          uuid: uid("trx"),
          schoolId: school.id,
          savingsAccountId: acc.id,
          studentId: st.id,
          classId: st.classId,
          referenceNumber: `DEP-202608${day}-${String(100 + i).padStart(6, "0")}`,
          type: "deposit",
          amount,
          direction: "credit",
          balanceBefore: acc.balance,
          balanceAfter: after,
          status: "completed",
          handoverStatus: i % 4 === 0 ? "reconciled" : "pending",
          transactionDate: `2026-08-${day}`,
          createdById: rina.userId,
        },
      });
      await prisma.ledgerEntry.create({
        data: { schoolId: school.id, transactionId: trx.id, accountId: acc.id, direction: "credit", amount, balanceAfter: after },
      });
      await prisma.savingsAccount.update({ where: { id: acc.id }, data: { balance: after } });
    }

    void principal;
  }

  if (alifId && firstSchoolId) {
    const alif = await prisma.student.findUnique({ where: { id: alifId }, include: { account: true } });
    await prisma.savingsGoal.create({
      data: {
        schoolId: firstSchoolId,
        studentId: alifId,
        title: "Sepeda Baru",
        targetAmount: 1500000,
        currentAmount: alif?.account?.balance ?? 485000,
        targetDate: "2027-06-30",
        icon: "bike",
      },
    });
    const firstSave = await prisma.badge.findUnique({ where: { code: "first_save" } });
    if (firstSave) {
      await prisma.studentBadge.create({ data: { schoolId: firstSchoolId, studentId: alifId, badgeId: firstSave.id } });
    }
    await prisma.xpEvent.create({
      data: { schoolId: firstSchoolId, studentId: alifId, amount: 20, reason: "Setoran pertama" },
    });

    const paid = await prisma.withdrawal.create({
      data: {
        schoolId: firstSchoolId,
        studentId: alifId,
        amount: 50000,
        reason: "Membeli perlengkapan sekolah",
        requestedById: parentUserId || undefined,
        status: "paid",
        approvedById: treasurerUserId || undefined,
        paidById: treasurerUserId || undefined,
        approvedAt: new Date("2026-08-18"),
        paidAt: new Date("2026-08-18"),
      },
    });
    if (alif?.account) {
      const before = alif.account.balance;
      const after = before - 50000;
      const trx = await prisma.transaction.create({
        data: {
          uuid: uid("trx"),
          schoolId: firstSchoolId,
          savingsAccountId: alif.account.id,
          studentId: alifId,
          classId: alif.classId,
          referenceNumber: "WDR-20260818-000001",
          type: "withdrawal",
          amount: 50000,
          direction: "debit",
          balanceBefore: before,
          balanceAfter: after,
          status: "completed",
          handoverStatus: "reconciled",
          transactionDate: "2026-08-18",
          createdById: treasurerUserId,
          notes: "Membeli perlengkapan sekolah",
        },
      });
      await prisma.savingsAccount.update({ where: { id: alif.account.id }, data: { balance: after } });
      await prisma.ledgerEntry.create({
        data: { schoolId: firstSchoolId, transactionId: trx.id, accountId: alif.account.id, direction: "debit", amount: 50000, balanceAfter: after },
      });
      await prisma.withdrawal.update({ where: { id: paid.id }, data: { transactionId: trx.id } });
    }

    await prisma.reconciliation.create({
      data: {
        schoolId: firstSchoolId,
        teacherId: rinaTeacherId,
        classId: class4AId,
        referenceNumber: "REC-20260819-000001",
        transactionCount: 4,
        systemAmount: 45000,
        receivedAmount: 45000,
        difference: 0,
        receivedById: treasurerUserId,
        handoverById: (await prisma.teacher.findUnique({ where: { id: rinaTeacherId } }))?.userId,
        status: "reconciled",
        handoverDate: "2026-08-19",
        receivedAt: new Date("2026-08-19"),
      },
    });

    if (parentUserId) {
      await prisma.notification.create({
        data: {
          schoolId: firstSchoolId,
          userId: parentUserId,
          category: "transaksi",
          title: "Setoran baru",
          body: "Alif Rahman menabung Rp10.000 hari ini. Saldo sekarang Rp485.000.",
        },
      });
    }
  }

  console.log("Seed selesai. Password semua akun demo: Password123!");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
