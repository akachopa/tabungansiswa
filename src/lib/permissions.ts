export const ROLES = {
  SUPER_ADMIN: "super_admin",
  SCHOOL_ADMIN: "school_admin",
  PRINCIPAL: "principal",
  TREASURER: "treasurer",
  TEACHER: "teacher",
  PARENT: "parent",
  STUDENT: "student",
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

export const PERMISSIONS = {
  SCHOOL_MANAGE: "school.manage",
  USERS_MANAGE: "users.manage",
  STUDENTS_VIEW: "students.view",
  STUDENTS_CREATE: "students.create",
  STUDENTS_UPDATE: "students.update",
  DEPOSITS_VIEW: "deposits.view",
  DEPOSITS_CREATE: "deposits.create",
  DEPOSITS_VOID: "deposits.void",
  WITHDRAWALS_CREATE: "withdrawals.create",
  WITHDRAWALS_APPROVE: "withdrawals.approve",
  WITHDRAWALS_PAY: "withdrawals.pay",
  RECONCILIATION_CREATE: "reconciliation.create",
  RECONCILIATION_APPROVE: "reconciliation.approve",
  REPORTS_VIEW: "reports.view",
  REPORTS_EXPORT: "reports.export",
  BILLING_MANAGE: "billing.manage",
  PLATFORM_MANAGE: "platform.manage",
} as const;

export const ROLE_PERMISSIONS: Record<RoleName, string[]> = {
  super_admin: Object.values(PERMISSIONS),
  school_admin: [
    PERMISSIONS.SCHOOL_MANAGE,
    PERMISSIONS.USERS_MANAGE,
    PERMISSIONS.STUDENTS_VIEW,
    PERMISSIONS.STUDENTS_CREATE,
    PERMISSIONS.STUDENTS_UPDATE,
    PERMISSIONS.DEPOSITS_VIEW,
    PERMISSIONS.DEPOSITS_CREATE,
    PERMISSIONS.DEPOSITS_VOID,
    PERMISSIONS.WITHDRAWALS_CREATE,
    PERMISSIONS.WITHDRAWALS_APPROVE,
    PERMISSIONS.WITHDRAWALS_PAY,
    PERMISSIONS.RECONCILIATION_CREATE,
    PERMISSIONS.RECONCILIATION_APPROVE,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.BILLING_MANAGE,
  ],
  principal: [
    PERMISSIONS.STUDENTS_VIEW,
    PERMISSIONS.DEPOSITS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
  ],
  treasurer: [
    PERMISSIONS.STUDENTS_VIEW,
    PERMISSIONS.DEPOSITS_VIEW,
    PERMISSIONS.DEPOSITS_CREATE,
    PERMISSIONS.DEPOSITS_VOID,
    PERMISSIONS.WITHDRAWALS_CREATE,
    PERMISSIONS.WITHDRAWALS_APPROVE,
    PERMISSIONS.WITHDRAWALS_PAY,
    PERMISSIONS.RECONCILIATION_APPROVE,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
  ],
  teacher: [
    PERMISSIONS.STUDENTS_VIEW,
    PERMISSIONS.DEPOSITS_VIEW,
    PERMISSIONS.DEPOSITS_CREATE,
    PERMISSIONS.RECONCILIATION_CREATE,
    PERMISSIONS.REPORTS_VIEW,
  ],
  parent: [PERMISSIONS.STUDENTS_VIEW, PERMISSIONS.WITHDRAWALS_CREATE],
  student: [PERMISSIONS.STUDENTS_VIEW],
};

export function permissionsFor(roles: string[]): string[] {
  const set = new Set<string>();
  for (const role of roles) {
    const list = ROLE_PERMISSIONS[role as RoleName] ?? [];
    list.forEach((p) => set.add(p));
  }
  return [...set];
}

export function hasPermission(roles: string[], permission: string): boolean {
  if (roles.includes(ROLES.SUPER_ADMIN)) return true;
  return permissionsFor(roles).includes(permission);
}

export function homeForRoles(roles: string[]): string {
  if (roles.includes(ROLES.SUPER_ADMIN)) return "/super";
  if (roles.includes(ROLES.PARENT) && !roles.some((r) => ["school_admin", "principal", "treasurer", "teacher"].includes(r))) {
    return "/parent";
  }
  if (roles.includes(ROLES.STUDENT) && roles.length === 1) return "/student";
  return "/dashboard";
}

export const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  school_admin: "Admin Sekolah",
  principal: "Kepala Sekolah",
  treasurer: "Bendahara",
  teacher: "Guru / Wali Kelas",
  parent: "Orang Tua",
  student: "Siswa",
};
