import { NextResponse } from "next/server";
import { commentSchema, escapeHtml, hasInjectionMarkers } from "@/lib/validation";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const parsed = commentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ accepted: false, error: parsed.error.issues[0].message }, { status: 400 });
  const sanitized = escapeHtml(parsed.data.comment);
  return NextResponse.json({ accepted: true, sanitized, changed: sanitized !== parsed.data.comment, suspicious: hasInjectionMarkers(parsed.data.comment), explanation: sanitized !== parsed.data.comment ? "HTML control characters were encoded, so the browser displays them as text instead of executing them." : "The comment was within limits and contained no HTML requiring encoding." });
}

