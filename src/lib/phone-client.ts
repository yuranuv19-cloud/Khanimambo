// Client-safe copy of the phone validation in lib/auth.ts (kept import-free of
// "server-only" so it can run in the browser for instant form feedback). The
// server route re-validates independently — this is a UX nicety, not the source of truth.
export function normalizePhoneClient(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, "");
  let national: string | null = null;

  if (digits.startsWith("258") && digits.length === 12) {
    national = digits.slice(3);
  } else if (digits.startsWith("0") && digits.length === 10) {
    national = digits.slice(1);
  } else if (digits.length === 9) {
    national = digits;
  }

  if (!national || !/^8[2-7]\d{7}$/.test(national)) return null;
  return `+258${national}`;
}
