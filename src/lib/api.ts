import { NextResponse } from "next/server";
import { getSession, type SessionUser } from "./auth";

export function jsonOk(data: unknown = {}, message = "OK", status = 200) {
  return NextResponse.json({ success: true, message, data }, { status });
}

export function jsonFail(message: string, status = 400, errors?: unknown) {
  return NextResponse.json({ success: false, message, errors }, { status });
}

export async function requireApiSession(): Promise<SessionUser | NextResponse> {
  const session = await getSession();
  if (!session) return jsonFail("Unauthenticated", 401);
  return session;
}

export function csvResponse(filename: string, header: string[], rows: (string | number)[][]) {
  const body = [header, ...rows]
    .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
