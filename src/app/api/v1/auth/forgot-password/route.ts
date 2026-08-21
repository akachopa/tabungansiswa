import { jsonOk } from "@/lib/api";

export async function POST() {
  return jsonOk({}, "Jika email terdaftar, tautan reset akan dikirim.");
}
