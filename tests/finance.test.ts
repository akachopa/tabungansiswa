import { beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/lib/auth";
import { createDeposit, FinanceError } from "../src/services/finance";
import { requestWithdrawal } from "../src/services/withdrawal";
import { receiveHandover, submitHandover } from "../src/services/reconciliation";
import { uid } from "../src/lib/format";

async function makeSchool(name: string) {
  const passwordHash = await hashPassword("Password123!");
  const school = await prisma.school.create({
    data: { uuid: uid("sch"), name, slug: uid("slug"), status: "active", onboardingDone: true },
  });
  await prisma.schoolSetting.create({ data: { schoolId: school.id, minDeposit: 1000, maxDeposit: 10_000_000 } });
  const user = await prisma.user.create({
    data: { uuid: uid("usr"), schoolId: school.id, name: "Admin", email: `${uid("u")}@test.local`, passwordHash },
  });
  const student = await prisma.student.create({
    data: { uuid: uid("std"), schoolId: school.id, name: "Siswa Tes", qrToken: uid("qr"), status: "active" },
  });
  const account = await prisma.savingsAccount.create({
    data: { schoolId: school.id, studentId: student.id, accountNumber: uid("acc"), balance: 100000 },
  });
  return { school, user, student, account };
}

describe("keuangan & isolasi tenant", () => {
  let a: Awaited<ReturnType<typeof makeSchool>>;
  let b: Awaited<ReturnType<typeof makeSchool>>;

  beforeAll(async () => {
    a = await makeSchool("Sekolah A Tes");
    b = await makeSchool("Sekolah B Tes");
  });

  it("user sekolah A tidak melihat siswa sekolah B", async () => {
    const found = await prisma.student.findFirst({
      where: { id: b.student.id, schoolId: a.school.id },
    });
    expect(found).toBeNull();
  });

  it("setoran dengan Idempotency-Key yang sama hanya sekali", async () => {
    const key = uid("idem");
    const first = await createDeposit({
      schoolId: a.school.id,
      studentId: a.student.id,
      amount: 10000,
      collectorUserId: a.user.id,
      idempotencyKey: key,
    });
    const second = await createDeposit({
      schoolId: a.school.id,
      studentId: a.student.id,
      amount: 10000,
      collectorUserId: a.user.id,
      idempotencyKey: key,
    });
    expect(second.duplicate).toBe(true);
    expect(second.transaction.id).toBe(first.transaction.id);
    const count = await prisma.transaction.count({
      where: { schoolId: a.school.id, idempotencyKey: key },
    });
    expect(count).toBe(1);
  });

  it("penarikan melebihi saldo ditolak", async () => {
    const acc = await prisma.savingsAccount.findUnique({ where: { studentId: a.student.id } });
    await expect(
      requestWithdrawal({
        schoolId: a.school.id,
        studentId: a.student.id,
        amount: (acc?.balance ?? 0) + 150000,
        requestedById: a.user.id,
      }),
    ).rejects.toBeInstanceOf(FinanceError);
  });

  it("rekonsiliasi selisih wajib alasan dan status discrepancy", async () => {
    await createDeposit({
      schoolId: a.school.id,
      studentId: a.student.id,
      amount: 20000,
      collectorUserId: a.user.id,
      idempotencyKey: uid("dep"),
    });
    const rec = await submitHandover({ schoolId: a.school.id, userId: a.user.id });
    await expect(
      receiveHandover({
        schoolId: a.school.id,
        reconciliationId: rec.id,
        userId: a.user.id,
        receivedAmount: rec.systemAmount - 10000,
      }),
    ).rejects.toBeInstanceOf(FinanceError);

    const updated = await receiveHandover({
      schoolId: a.school.id,
      reconciliationId: rec.id,
      userId: a.user.id,
      receivedAmount: rec.systemAmount - 10000,
      reason: "Uang kurang saat dihitung",
    });
    expect(updated.status).toBe("discrepancy");
    expect(updated.difference).toBe(-10000);
  });

  it("tidak bisa menyetor ke siswa tenant lain", async () => {
    await expect(
      createDeposit({
        schoolId: a.school.id,
        studentId: b.student.id,
        amount: 5000,
        collectorUserId: a.user.id,
        idempotencyKey: uid("x"),
      }),
    ).rejects.toBeInstanceOf(FinanceError);
  });
});
