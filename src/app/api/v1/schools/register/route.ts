import { NextRequest } from "next/server";
import { registerSchool } from "@/services/school";
import { buildSessionFromUser, setSessionCookie } from "@/lib/auth";
import { jsonFail, jsonOk } from "@/lib/api";

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  try {
    const created = await registerSchool({
      schoolName: b.schoolName || b.name,
      npsn: b.npsn,
      educationLevel: b.educationLevel,
      schoolStatus: b.schoolStatus,
      province: b.province,
      city: b.city,
      district: b.district,
      address: b.address,
      schoolPhone: b.phone,
      schoolEmail: b.email,
      adminName: b.adminName,
      adminEmail: b.adminEmail,
      adminPhone: b.adminPhone,
      password: b.password,
      planCode: b.planCode,
      referralCode: b.referralCode,
    });
    const session = await buildSessionFromUser(created.user.id);
    await setSessionCookie(session);
    return jsonOk({ school: created.school, user: { id: created.user.id, email: created.user.email } }, "Tenant created");
  } catch (e) {
    return jsonFail(e instanceof Error ? e.message : "Gagal daftar", 400);
  }
}
