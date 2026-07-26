// Client-safe copy of the phone validation in lib/auth.ts (kept import-free of
// "server-only" so it can run in the browser for instant form feedback). The
// server route re-validates independently — this is a UX nicety, not the source of truth.
// Keep in sync with normalizePhone() in lib/auth.ts.
export function normalizePhoneClient(raw: string): string | null {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d]/g, "");

  let mzNational: string | null = null;
  if (digits.startsWith("258") && digits.length === 12) {
    mzNational = digits.slice(3);
  } else if (digits.startsWith("0") && digits.length === 10) {
    mzNational = digits.slice(1);
  } else if (digits.length === 9) {
    mzNational = digits;
  }
  if (mzNational && /^8[2-7]\d{7}$/.test(mzNational)) {
    return `+258${mzNational}`;
  }

  if (trimmed.startsWith("+") && /^\d{8,15}$/.test(digits)) {
    return `+${digits}`;
  }

  return null;
}
