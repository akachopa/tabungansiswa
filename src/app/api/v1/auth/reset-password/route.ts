import { jsonOk } from "@/lib/api";

export async function POST() {
  return jsonOk({}, "Reset password diterima. Untuk produksi, tautkan email token.");
}
