"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSessionCookie, loginWithEmail, requireSession, setSessionCookie, buildSessionFromUser } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { parseRupiah, todayISO, uid } from "@/lib/format";
import { requireSchoolId } from "@/lib/tenant";
import { registerSchool, createStudentWithAccount } from "@/services/school";
import { createBulkDeposits, createDeposit, voidTransaction, createOpeningBalance } from "@/services/finance";
import { cancelWithdrawal, decideWithdrawal, payWithdrawal, requestWithdrawal } from "@/services/withdrawal";
import { createClosing, receiveHandover, submitHandover } from "@/services/reconciliation";
import { hashPassword } from "@/lib/auth";
import { ROLES } from "@/lib/permissions";

function err(e: unknown) {
  return e instanceof Error ? e.message : "Terjadi kesalahan.";
}

export async function actionLogin(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "");
  const result = await loginWithEmail(email, password);
  if ("error" in result && result.error) return { ok: false, error: result.error };
  await writeAudit({
    schoolId: result.session?.schoolId,
    userId: result.session?.userId,
    action: "login",
    entityType: "user",
    entityId: result.session?.userId,
  });
  redirect(next || result.redirectTo || "/dashboard");
}

export async function actionLogout() {
  const session = await requireSession().catch(() => null);
  await clearSessionCookie();
  if (session) {
    await writeAudit({
      schoolId: session.schoolId,
      userId: session.userId,
      action: "logout",
      entityType: "user",
      entityId: session.userId,
    });
  }
  redirect("/login");
}

export async function actionRegisterSchool(formData: FormData) {
  try {
    const password = String(formData.get("password") || "");
    const confirm = String(formData.get("password_confirm") || "");
    if (password !== confirm) return { ok: false, error: "Konfirmasi kata sandi tidak sama." };
    if (password.length < 8) return { ok: false, error: "Kata sandi minimal 8 karakter." };
    if (!formData.get("agree")) return { ok: false, error: "Anda harus menyetujui syarat dan ketentuan." };

    const created = await registerSchool({
      schoolName: String(formData.get("school_name") || ""),
      npsn: String(formData.get("npsn") || "") || undefined,
      educationLevel: String(formData.get("education_level") || "") || undefined,
      schoolStatus: String(formData.get("school_status") || "") || undefined,
      province: String(formData.get("province") || "") || undefined,
      city: String(formData.get("city") || "") || undefined,
      district: String(formData.get("district") || "") || undefined,
      address: String(formData.get("address") || "") || undefined,
      schoolPhone: String(formData.get("school_phone") || "") || undefined,
      schoolEmail: String(formData.get("school_email") || "") || undefined,
      adminName: String(formData.get("admin_name") || ""),
      adminEmail: String(formData.get("admin_email") || ""),
      adminPhone: String(formData.get("admin_phone") || "") || undefined,
      password,
      planCode: String(formData.get("plan_code") || "free"),
      referralCode: String(formData.get("referral_code") || "") || undefined,
    });
    const session = await buildSessionFromUser(created.user.id);
    await setSessionCookie(session);
    redirect("/onboarding");
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionOnboarding(step: number, formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    if (step === 1) {
      await prisma.school.update({
        where: { id: schoolId },
        data: {
          name: String(formData.get("name") || ""),
          phone: String(formData.get("phone") || "") || undefined,
          email: String(formData.get("email") || "") || undefined,
          address: String(formData.get("address") || "") || undefined,
          onboardingStep: 2,
        },
      });
    }
    if (step === 2) {
      await prisma.academicYear.updateMany({ where: { schoolId }, data: { isActive: false } });
      await prisma.academicYear.create({
        data: {
          schoolId,
          name: String(formData.get("name") || "2026/2027"),
          semester: Number(formData.get("semester") || 1),
          startDate: String(formData.get("start_date") || todayISO()),
          endDate: String(formData.get("end_date") || todayISO()),
          isActive: true,
        },
      });
      await prisma.school.update({ where: { id: schoolId }, data: { onboardingStep: 3 } });
    }
    if (step === 3) {
      const year = await prisma.academicYear.findFirst({ where: { schoolId, isActive: true } });
      const names = String(formData.get("classes") || "")
        .split(/\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const name of names) {
        const grade = parseInt(name, 10) || 1;
        await prisma.schoolClass.create({
          data: { schoolId, academicYearId: year!.id, name, grade, status: "active" },
        });
      }
      await prisma.school.update({ where: { id: schoolId }, data: { onboardingStep: 4 } });
    }
    if (step === 4) {
      const name = String(formData.get("name") || "");
      if (name) {
        const email = String(formData.get("email") || "").toLowerCase();
        let userId: number | undefined;
        if (email) {
          const passwordHash = await hashPassword("Password123!");
          const user = await prisma.user.create({
            data: { uuid: uid("usr"), schoolId, name, email, phone: String(formData.get("phone") || "") || undefined, passwordHash },
          });
          const role = await prisma.role.findUnique({ where: { name: ROLES.TEACHER } });
          if (role) await prisma.userRole.create({ data: { userId: user.id, roleId: role.id, schoolId } });
          userId = user.id;
        }
        await prisma.teacher.create({
          data: {
            schoolId,
            name,
            nip: String(formData.get("nip") || "") || undefined,
            phone: String(formData.get("phone") || "") || undefined,
            email: email || undefined,
            userId,
          },
        });
      }
      await prisma.school.update({ where: { id: schoolId }, data: { onboardingStep: 5 } });
    }
    if (step === 5) {
      const name = String(formData.get("name") || "");
      if (name) {
        const cls = await prisma.schoolClass.findFirst({ where: { schoolId } });
        await createStudentWithAccount({
          schoolId,
          name,
          nis: String(formData.get("nis") || "") || undefined,
          gender: String(formData.get("gender") || "") || undefined,
          classId: cls?.id,
          parentName: String(formData.get("parent_name") || "") || undefined,
          parentPhone: String(formData.get("parent_phone") || "") || undefined,
        });
      }
      await prisma.school.update({ where: { id: schoolId }, data: { onboardingStep: 6 } });
    }
    if (step === 6) {
      await prisma.schoolSetting.upsert({
        where: { schoolId },
        update: {
          minDeposit: parseRupiah(String(formData.get("min_deposit") || "1000")),
          maxDeposit: parseRupiah(String(formData.get("max_deposit") || "10000000")),
          allowWithdrawal: formData.get("allow_withdrawal") === "on",
          withdrawalApproval: formData.get("withdrawal_approval") === "on",
          parentNotification: formData.get("parent_notification") === "on",
        },
        create: { schoolId },
      });
      await prisma.school.update({ where: { id: schoolId }, data: { onboardingStep: 7 } });
    }
    if (step === 7) {
      await prisma.school.update({ where: { id: schoolId }, data: { onboardingDone: true, onboardingStep: 7 } });
      redirect("/dashboard");
    }
    revalidatePath("/onboarding");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionCreateDeposit(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    const amount = parseRupiah(String(formData.get("amount") || "0"));
    const studentId = Number(formData.get("student_id"));
    const res = await createDeposit({
      schoolId,
      studentId,
      amount,
      transactionDate: String(formData.get("transaction_date") || todayISO()),
      paymentMethod: String(formData.get("payment_method") || "tunai"),
      notes: String(formData.get("notes") || "") || undefined,
      collectorUserId: session.userId,
      idempotencyKey: String(formData.get("idempotency_key") || "") || uid("dep"),
    });
    revalidatePath("/deposits");
    revalidatePath("/dashboard");
    return {
      ok: true,
      reference: res.transaction.referenceNumber,
      duplicate: res.duplicate,
      id: res.transaction.id,
    };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionBulkDeposit(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    const raw = String(formData.get("items") || "[]");
    const items = JSON.parse(raw) as { studentId: number; amount: number }[];
    const created = await createBulkDeposits({
      schoolId,
      collectorUserId: session.userId,
      transactionDate: String(formData.get("transaction_date") || todayISO()),
      items: items.map((i) => ({ studentId: i.studentId, amount: parseRupiah(i.amount) })),
      idempotencyKey: String(formData.get("idempotency_key") || uid("bulk")),
    });
    revalidatePath("/deposits");
    return { ok: true, count: created.length, total: created.reduce((s, t) => s + t.amount, 0) };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionVoidTransaction(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    await voidTransaction({
      schoolId,
      transactionId: Number(formData.get("transaction_id")),
      userId: session.userId,
      reason: String(formData.get("reason") || ""),
    });
    revalidatePath("/corrections");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionRequestWithdrawal(formData: FormData) {
  const session = await requireSession();
  const schoolId = session.schoolId ?? Number(formData.get("school_id"));
  try {
    await requestWithdrawal({
      schoolId,
      studentId: Number(formData.get("student_id")),
      amount: parseRupiah(String(formData.get("amount") || "0")),
      reason: String(formData.get("reason") || "") || undefined,
      requestedById: session.userId,
    });
    revalidatePath("/withdrawals");
    revalidatePath("/parent");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionDecideWithdrawal(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    await decideWithdrawal({
      schoolId,
      withdrawalId: Number(formData.get("withdrawal_id")),
      userId: session.userId,
      decision: String(formData.get("decision")) as "approved" | "rejected",
      notes: String(formData.get("notes") || "") || undefined,
    });
    revalidatePath("/withdrawals");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionPayWithdrawal(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    await payWithdrawal({
      schoolId,
      withdrawalId: Number(formData.get("withdrawal_id")),
      userId: session.userId,
    });
    revalidatePath("/withdrawals");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionCancelWithdrawal(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    await cancelWithdrawal({
      schoolId,
      withdrawalId: Number(formData.get("withdrawal_id")),
      userId: session.userId,
    });
    revalidatePath("/withdrawals");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionHandover(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    const teacher = await prisma.teacher.findFirst({ where: { schoolId, userId: session.userId } });
    await submitHandover({
      schoolId,
      userId: session.userId,
      teacherId: teacher?.id,
      classId: formData.get("class_id") ? Number(formData.get("class_id")) : null,
      notes: String(formData.get("notes") || "") || undefined,
    });
    revalidatePath("/reconciliation");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionReceiveHandover(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    await receiveHandover({
      schoolId,
      reconciliationId: Number(formData.get("reconciliation_id")),
      userId: session.userId,
      receivedAmount: parseRupiah(String(formData.get("received_amount") || "0")),
      reason: String(formData.get("reason") || "") || undefined,
    });
    revalidatePath("/reconciliation");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionClosing(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    await createClosing({
      schoolId,
      userId: session.userId,
      closingDate: String(formData.get("closing_date") || todayISO()),
      actualCash: parseRupiah(String(formData.get("actual_cash") || "0")),
      notes: String(formData.get("notes") || "") || undefined,
    });
    revalidatePath("/closing");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionSaveStudent(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    const id = formData.get("id") ? Number(formData.get("id")) : null;
    if (id) {
      await prisma.student.update({
        where: { id },
        data: {
          name: String(formData.get("name") || ""),
          nis: String(formData.get("nis") || "") || undefined,
          nisn: String(formData.get("nisn") || "") || undefined,
          gender: String(formData.get("gender") || "") || undefined,
          classId: formData.get("class_id") ? Number(formData.get("class_id")) : null,
          status: String(formData.get("status") || "active"),
        },
      });
    } else {
      await createStudentWithAccount({
        schoolId,
        name: String(formData.get("name") || ""),
        nis: String(formData.get("nis") || "") || undefined,
        nisn: String(formData.get("nisn") || "") || undefined,
        gender: String(formData.get("gender") || "") || undefined,
        classId: formData.get("class_id") ? Number(formData.get("class_id")) : null,
        parentName: String(formData.get("parent_name") || "") || undefined,
        parentPhone: String(formData.get("parent_phone") || "") || undefined,
        parentEmail: String(formData.get("parent_email") || "") || undefined,
      });
      const opening = parseRupiah(String(formData.get("opening_balance") || "0"));
      if (opening > 0) {
        const student = await prisma.student.findFirst({
          where: { schoolId, name: String(formData.get("name") || "") },
          orderBy: { id: "desc" },
        });
        if (student) await createOpeningBalance({ schoolId, studentId: student.id, amount: opening, userId: session.userId });
      }
    }
    revalidatePath("/students");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionSaveClass(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    const year = await prisma.academicYear.findFirst({ where: { schoolId, isActive: true } });
    if (!year) return { ok: false, error: "Belum ada tahun ajaran aktif." };
    await prisma.schoolClass.create({
      data: {
        schoolId,
        academicYearId: year.id,
        name: String(formData.get("name") || ""),
        grade: Number(formData.get("grade") || 1),
        homeroomTeacherId: formData.get("teacher_id") ? Number(formData.get("teacher_id")) : null,
      },
    });
    revalidatePath("/classes");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionSaveTeacher(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    await prisma.teacher.create({
      data: {
        schoolId,
        name: String(formData.get("name") || ""),
        nip: String(formData.get("nip") || "") || undefined,
        phone: String(formData.get("phone") || "") || undefined,
        email: String(formData.get("email") || "") || undefined,
      },
    });
    revalidatePath("/teachers");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionSaveParent(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    await prisma.parent.create({
      data: {
        schoolId,
        name: String(formData.get("name") || ""),
        phone: String(formData.get("phone") || "") || undefined,
        email: String(formData.get("email") || "") || undefined,
        address: String(formData.get("address") || "") || undefined,
      },
    });
    revalidatePath("/parents");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionSaveYear(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    if (formData.get("is_active") === "on") {
      await prisma.academicYear.updateMany({ where: { schoolId }, data: { isActive: false } });
    }
    await prisma.academicYear.create({
      data: {
        schoolId,
        name: String(formData.get("name") || ""),
        semester: Number(formData.get("semester") || 1),
        startDate: String(formData.get("start_date") || todayISO()),
        endDate: String(formData.get("end_date") || todayISO()),
        isActive: formData.get("is_active") === "on",
      },
    });
    revalidatePath("/academic-years");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionSaveSettings(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    await prisma.school.update({
      where: { id: schoolId },
      data: {
        name: String(formData.get("name") || ""),
        address: String(formData.get("address") || "") || undefined,
        phone: String(formData.get("phone") || "") || undefined,
        email: String(formData.get("email") || "") || undefined,
        brandName: String(formData.get("brand_name") || "") || undefined,
        primaryColor: String(formData.get("primary_color") || "") || undefined,
        receiptFooter: String(formData.get("receipt_footer") || "") || undefined,
      },
    });
    await prisma.schoolSetting.upsert({
      where: { schoolId },
      update: {
        minDeposit: parseRupiah(String(formData.get("min_deposit") || "1000")),
        maxDeposit: parseRupiah(String(formData.get("max_deposit") || "10000000")),
        allowWithdrawal: formData.get("allow_withdrawal") === "on",
        withdrawalApproval: formData.get("withdrawal_approval") === "on",
        requireParentApproval: formData.get("require_parent_approval") === "on",
        parentNotification: formData.get("parent_notification") === "on",
        enableXp: formData.get("enable_xp") === "on",
        enableBadge: formData.get("enable_badge") === "on",
        enableStreak: formData.get("enable_streak") === "on",
      },
      create: { schoolId },
    });
    await writeAudit({
      schoolId,
      userId: session.userId,
      action: "change_setting",
      entityType: "school_setting",
      entityId: schoolId,
    });
    revalidatePath("/settings");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionImportStudents(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    const raw = String(formData.get("rows") || "[]");
    const rows = JSON.parse(raw) as Array<Record<string, string>>;
    const errors: { row: number; message: string }[] = [];
    let success = 0;
    const year = await prisma.academicYear.findFirst({ where: { schoolId, isActive: true } });
    for (const [i, row] of rows.entries()) {
      if (!row.nama && !row.name) {
        errors.push({ row: i + 1, message: "Nama wajib." });
        continue;
      }
      const className = row.kelas || row.class || "";
      let classId: number | null = null;
      if (className && year) {
        const cls =
          (await prisma.schoolClass.findFirst({
            where: { schoolId, name: className, academicYearId: year.id },
          })) ||
          (await prisma.schoolClass.create({
            data: { schoolId, academicYearId: year.id, name: className, grade: parseInt(className, 10) || 1 },
          }));
        classId = cls.id;
      }
      const student = await createStudentWithAccount({
        schoolId,
        name: row.nama || row.name,
        nis: row.nis,
        nisn: row.nisn,
        gender: row.jk || row.gender,
        classId,
        parentName: row.orang_tua || row.parent,
        parentPhone: row.whatsapp || row.phone,
      });
      const opening = parseRupiah(row.saldo_awal || row.opening || "0");
      if (opening > 0) {
        await createOpeningBalance({ schoolId, studentId: student.id, amount: opening, userId: session.userId, notes: "Saldo awal import" });
      }
      success += 1;
    }
    await prisma.importBatch.create({
      data: {
        schoolId,
        type: "students",
        totalRows: rows.length,
        successRows: success,
        errorRows: errors.length,
        errors: JSON.stringify(errors),
        status: "done",
      },
    });
    revalidatePath("/students");
    return { ok: true, success, errors };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionCreateGoal(formData: FormData) {
  const session = await requireSession();
  const schoolId = session.schoolId!;
  try {
    await prisma.savingsGoal.create({
      data: {
        schoolId,
        studentId: Number(formData.get("student_id")),
        title: String(formData.get("title") || ""),
        targetAmount: parseRupiah(String(formData.get("target_amount") || "0")),
        targetDate: String(formData.get("target_date") || "") || undefined,
        icon: String(formData.get("icon") || "target"),
      },
    });
    revalidatePath("/goals");
    revalidatePath("/student");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}

export async function actionMarkNotificationRead(id: number) {
  const session = await requireSession();
  await prisma.notification.updateMany({ where: { id, userId: session.userId }, data: { isRead: true } });
  revalidatePath("/notifications");
}

export async function actionCompleteLesson(lessonId: number, studentId: number, score?: number) {
  const session = await requireSession();
  await prisma.literacyProgress.upsert({
    where: { studentId_lessonId: { studentId, lessonId } },
    update: { completed: true, score: score ?? 100, completedAt: new Date() },
    create: { studentId, lessonId, completed: true, score: score ?? 100, completedAt: new Date() },
  });
  await prisma.xpEvent.create({
    data: { schoolId: session.schoolId!, studentId, userId: session.userId, amount: 20, reason: "Menyelesaikan materi finansial" },
  });
  revalidatePath("/student/learn");
  return { ok: true };
}

export async function actionSuperSchoolStatus(formData: FormData) {
  const session = await requireSession();
  if (!session.roles.includes("super_admin")) return { ok: false, error: "Tidak diizinkan." };
  const id = Number(formData.get("school_id"));
  const status = String(formData.get("status") || "active");
  await prisma.school.update({ where: { id }, data: { status } });
  await writeAudit({
    userId: session.userId,
    action: status === "suspended" ? "suspend" : "update",
    entityType: "school",
    entityId: id,
    newValues: { status },
  });
  revalidatePath("/super/schools");
  return { ok: true };
}

export async function actionChangePlan(formData: FormData) {
  const session = await requireSession();
  if (!session.roles.includes("super_admin")) return { ok: false, error: "Tidak diizinkan." };
  const schoolId = Number(formData.get("school_id"));
  const plan = await prisma.plan.findUnique({ where: { code: String(formData.get("plan_code")) } });
  if (!plan) return { ok: false, error: "Paket tidak ada." };
  await prisma.subscription.update({ where: { schoolId }, data: { planId: plan.id, status: "active" } });
  revalidatePath("/super/schools");
  return { ok: true };
}

export async function actionSupportTicket(formData: FormData) {
  await prisma.supportTicket.create({
    data: {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      subject: String(formData.get("subject") || ""),
      message: String(formData.get("message") || ""),
    },
  });
  return { ok: true };
}

export async function actionSaveUser(formData: FormData) {
  const session = await requireSession();
  const schoolId = requireSchoolId(session);
  try {
    const email = String(formData.get("email") || "").toLowerCase();
    const name = String(formData.get("name") || "");
    const roleName = String(formData.get("role") || "teacher");
    const passwordHash = await hashPassword(String(formData.get("password") || "Password123!"));
    const user = await prisma.user.create({
      data: { uuid: uid("usr"), schoolId, name, email, phone: String(formData.get("phone") || "") || undefined, passwordHash },
    });
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (role) await prisma.userRole.create({ data: { userId: user.id, roleId: role.id, schoolId } });
    await writeAudit({ schoolId, userId: session.userId, action: "create", entityType: "user", entityId: user.id });
    revalidatePath("/users");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: err(e) };
  }
}
