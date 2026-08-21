import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { slugify, uid } from "@/lib/format";
import { ROLES } from "@/lib/permissions";
import { ensureSavingsAccount } from "./finance";

const DEFAULT_FEATURES: Record<string, Record<string, boolean>> = {
  free: {
    parent_portal: false,
    qr_student: false,
    gamification: false,
    whatsapp: false,
    advanced_report: false,
    custom_branding: false,
    bulk_deposit: false,
  },
  basic: {
    parent_portal: true,
    qr_student: true,
    gamification: false,
    whatsapp: false,
    advanced_report: false,
    custom_branding: false,
    bulk_deposit: true,
  },
  pro: {
    parent_portal: true,
    qr_student: true,
    gamification: true,
    whatsapp: true,
    advanced_report: true,
    custom_branding: true,
    bulk_deposit: true,
  },
  enterprise: {
    parent_portal: true,
    qr_student: true,
    gamification: true,
    whatsapp: true,
    advanced_report: true,
    custom_branding: true,
    bulk_deposit: true,
  },
};

export async function registerSchool(input: {
  schoolName: string;
  npsn?: string;
  educationLevel?: string;
  schoolStatus?: string;
  province?: string;
  city?: string;
  district?: string;
  address?: string;
  schoolPhone?: string;
  schoolEmail?: string;
  adminName: string;
  adminEmail: string;
  adminPhone?: string;
  password: string;
  planCode?: string;
  referralCode?: string;
}) {
  const email = input.adminEmail.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Email administrator sudah terdaftar.");

  let slug = slugify(input.schoolName) || `sekolah-${Date.now()}`;
  const slugTaken = await prisma.school.findUnique({ where: { slug } });
  if (slugTaken) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const plan = await prisma.plan.findUnique({
    where: { code: (input.planCode || "free").toLowerCase() },
  });
  if (!plan) throw new Error("Paket tidak ditemukan.");

  let referrerSchoolId: number | undefined;
  if (input.referralCode) {
    const referrer = await prisma.school.findUnique({ where: { referralCode: input.referralCode } });
    referrerSchoolId = referrer?.id;
  }

  const trialDays = 14;
  const trialEnds = new Date();
  trialEnds.setDate(trialEnds.getDate() + trialDays);

  const passwordHash = await hashPassword(input.password);
  const role = await prisma.role.findUnique({ where: { name: ROLES.SCHOOL_ADMIN } });
  if (!role) throw new Error("Role belum diinisialisasi.");

  const created = await prisma.$transaction(async (tx) => {
    const school = await tx.school.create({
      data: {
        uuid: uid("sch"),
        name: input.schoolName,
        slug,
        npsn: input.npsn,
        educationLevel: input.educationLevel,
        schoolStatus: input.schoolStatus,
        province: input.province,
        city: input.city,
        district: input.district,
        address: input.address,
        phone: input.schoolPhone,
        email: input.schoolEmail,
        status: plan.code === "free" ? "active" : "trial",
        referralCode: slug.toUpperCase().slice(0, 8),
        referrerSchoolId,
      },
    });

    const user = await tx.user.create({
      data: {
        uuid: uid("usr"),
        schoolId: school.id,
        name: input.adminName,
        email,
        phone: input.adminPhone,
        passwordHash,
        emailVerifiedAt: new Date(),
        status: "active",
      },
    });

    await tx.userRole.create({
      data: { userId: user.id, roleId: role.id, schoolId: school.id },
    });

    await tx.schoolSetting.create({ data: { schoolId: school.id } });

    await tx.subscription.create({
      data: {
        schoolId: school.id,
        planId: plan.id,
        status: plan.code === "free" ? "active" : "trial",
        trialEndsAt: plan.code === "free" ? null : trialEnds,
        currentPeriodEnd: trialEnds,
        billingCycle: "monthly",
      },
    });

    return { school, user };
  });

  await writeAudit({
    schoolId: created.school.id,
    userId: created.user.id,
    action: "create",
    entityType: "school",
    entityId: created.school.id,
    newValues: { name: created.school.name, plan: plan.code },
  });

  return created;
}

export async function createStudentWithAccount(input: {
  schoolId: number;
  name: string;
  nis?: string;
  nisn?: string;
  gender?: string;
  classId?: number | null;
  birthPlace?: string;
  birthDate?: string;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  openingBalance?: number;
  userId?: number;
}) {
  const student = await prisma.student.create({
    data: {
      uuid: uid("std"),
      schoolId: input.schoolId,
      classId: input.classId ?? null,
      nis: input.nis,
      nisn: input.nisn,
      name: input.name,
      gender: input.gender,
      birthPlace: input.birthPlace,
      birthDate: input.birthDate,
      qrToken: uid("qr"),
      status: "active",
    },
  });
  await ensureSavingsAccount(input.schoolId, student.id);

  if (input.parentName) {
    let parent = input.parentPhone
      ? await prisma.parent.findFirst({
          where: { schoolId: input.schoolId, phone: input.parentPhone },
        })
      : null;
    if (!parent) {
      parent = await prisma.parent.create({
        data: {
          schoolId: input.schoolId,
          name: input.parentName,
          phone: input.parentPhone,
          email: input.parentEmail,
        },
      });
    }
    await prisma.studentParent.create({
      data: { studentId: student.id, parentId: parent.id, relationship: "Orang Tua", isPrimary: true },
    });
  }

  return student;
}

export { DEFAULT_FEATURES };
