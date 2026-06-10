import { NextResponse } from "next/server";
import { loginSchema, hasInjectionMarkers } from "@/lib/validation";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ accepted: false, error: parsed.error.issues[0].message, rule: "Email format and password length are enforced on the server." }, { status: 400 });
  if (hasInjectionMarkers(parsed.data.email)) return NextResponse.json({ accepted: false, error: "Injection-like syntax was blocked.", rule: "Credentials are validated as data, never concatenated into a query." }, { status: 400 });
  return NextResponse.json({ accepted: true, normalized: { email: parsed.data.email.toLowerCase(), password: "••••••••" }, safeQuery: "SELECT id FROM users WHERE email = ? AND password_hash = ?", explanation: "Placeholders keep credentials separate from SQL instructions." });
}

