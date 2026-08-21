import { NextRequest } from "next/server";
import { loginWithEmail } from "@/lib/auth";
import { jsonFail, jsonOk } from "@/lib/api";
import { writeAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const result = await loginWithEmail(String(body.email || ""), String(body.password || ""));
  if ("error" in result && result.error) return jsonFail(result.error, 401);
  await writeAudit({
    schoolId: result.session?.schoolId,
    userId: result.session?.userId,
    action: "login",
    entityType: "user",
    entityId: result.session?.userId,
  });
  return jsonOk({ user: result.session, redirectTo: result.redirectTo }, "Logged in");
}
