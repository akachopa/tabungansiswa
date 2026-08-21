import { clearSessionCookie, getSession } from "@/lib/auth";
import { jsonOk } from "@/lib/api";

export async function POST() {
  const session = await getSession();
  await clearSessionCookie();
  return jsonOk({ userId: session?.userId }, "Logged out");
}
