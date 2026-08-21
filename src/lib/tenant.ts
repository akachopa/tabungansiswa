import { prisma } from "./prisma";
import type { SessionUser } from "./auth";

export class TenantError extends Error {
  constructor(message = "Data tidak ditemukan.") {
    super(message);
    this.name = "TenantError";
  }
}

export function requireSchoolId(session: SessionUser): number {
  if (!session.schoolId) {
    throw new TenantError("Akun ini tidak terhubung ke sekolah.");
  }
  return session.schoolId;
}

export function assertSchool(resourceSchoolId: number | null | undefined, currentSchoolId: number) {
  if (!resourceSchoolId || resourceSchoolId !== currentSchoolId) {
    throw new TenantError("Data tidak ditemukan.");
  }
}

export async function findStudentInTenant(schoolId: number, studentId: number) {
  const student = await prisma.student.findFirst({
    where: { id: studentId, schoolId },
    include: {
      class: true,
      account: true,
      parents: { include: { parent: true } },
    },
  });
  if (!student) throw new TenantError("Siswa tidak ditemukan.");
  return student;
}

export function parseFeatures(raw: string | null | undefined): Record<string, boolean> {
  try {
    return JSON.parse(raw || "{}") as Record<string, boolean>;
  } catch {
    return {};
  }
}

export async function getSchoolFeatures(schoolId: number) {
  const sub = await prisma.subscription.findUnique({
    where: { schoolId },
    include: { plan: true },
  });
  const defaults = {
    parent_portal: true,
    qr_student: true,
    gamification: true,
    whatsapp: false,
    advanced_report: true,
    custom_branding: false,
  };
  if (!sub) return defaults;
  return { ...defaults, ...parseFeatures(sub.plan.features) };
}
