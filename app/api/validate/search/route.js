import { NextResponse } from "next/server";
import { searchSchema, cleanSearch, hasInjectionMarkers } from "@/lib/validation";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const parsed = searchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ accepted: false, error: parsed.error.issues[0].message }, { status: 400 });
  if (hasInjectionMarkers(parsed.data.query)) {
    return NextResponse.json({
      accepted: false,
      error: "Injection-like search syntax was blocked.",
      rule: "Suspicious command and query markers are rejected before search processing."
    }, { status: 400 });
  }
  const cleaned = cleanSearch(parsed.data.query);
  if (!cleaned) return NextResponse.json({ accepted: false, error: "The search contained only blocked characters.", rule: "Search accepts letters, numbers, spaces, apostrophes, periods, and hyphens." }, { status: 400 });
  return NextResponse.json({ accepted: true, cleaned, changed: cleaned !== parsed.data.query, suspicious: hasInjectionMarkers(parsed.data.query), safeQuery: "SELECT title FROM articles WHERE title LIKE ? LIMIT 20", explanation: "The term is normalized, limited, and passed separately as a query parameter." });
}
