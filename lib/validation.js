import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(120),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128)
});

export const commentSchema = z.object({
  comment: z.string().trim().min(2, "Comment is too short.").max(500, "Keep comments under 500 characters.")
});

export const searchSchema = z.object({
  query: z.string().trim().min(1, "Enter a search term.").max(80, "Search is too long.")
});

export function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function cleanSearch(value) {
  return value.normalize("NFKC").replace(/[^\p{L}\p{N}\s.'-]/gu, "").replace(/\s+/g, " ").trim();
}

export function hasInjectionMarkers(value) {
  return /(<script|javascript:|on\w+\s*=|union\s+select|drop\s+table|--|;\s*(delete|insert|update)|\$\(|`)/i.test(value);
}

