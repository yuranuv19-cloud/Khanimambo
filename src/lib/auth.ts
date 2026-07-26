import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { createHash, randomInt } from "crypto";
import { db } from "./db";

// Phone + SMS OTP auth, no passwords — per brief section 10.2:
// "Login por número de telemóvel + código SMS (sem palavra-passe complicada)".

const SESSION_COOKIE = "kanimambo_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days — re-verifying by SMS every visit is a bad idea on expensive data plans

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET is not set — copy .env.example to .env.local and set it.");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  kind: "professional" | "client";
  id: string;
  phone: string;
};

// ---------- Phone normalization ----------

// Accepts local Mozambican formats (82/83/84/85/86/87 xxxxxxx, with or without
// leading 0 or +258) and returns E.164, validated strictly since this is the
// primary case and ambiguous bare digits should never silently guess wrong.
//
// Also accepts any other country's number, but ONLY when typed with an
// explicit "+" — diaspora clients (brief section 3: "Moçambicanos na
// diáspora... resolvem problemas de casas da família à distância") and an
// admin based outside Mozambique both need this. A bare, no-"+" number stays
// Mozambique-only: there's no country code to disambiguate it otherwise.
export function normalizePhone(raw: string): string | null {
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

// ---------- OTP ----------

function hashOtp(code: string, phone: string) {
  return createHash("sha256").update(`${phone}:${code}:${process.env.SESSION_SECRET ?? ""}`).digest("hex");
}

export async function issueOtp(phone: string) {
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  await db.otpCode.create({
    data: { phone, code: hashOtp(code, phone), expiresAt },
  });

  await sendSms(phone, code);
  return { expiresAt };
}

async function sendSms(phone: string, code: string) {
  const provider = process.env.SMS_PROVIDER ?? "console";

  if (provider === "console") {
    // Dev-only fallback so the flow is testable before an SMS provider is wired up.
    console.log(`[SMS to ${phone}] O seu código Kanimambo Serviços é: ${code}`);
    return;
  }

  // TODO: wire up a real provider (Twilio or a Mozambique-local aggregator) here.
  // Keeping this as a hard error rather than silently pretending to send —
  // a "successful" login that never got an SMS is worse than a clear failure.
  throw new Error(`SMS provider "${provider}" is not implemented yet.`);
}

export async function verifyOtp(phone: string, code: string) {
  const candidate = await db.otpCode.findFirst({
    where: { phone, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });

  if (!candidate) return { ok: false as const, reason: "expired_or_missing" as const };
  if (candidate.attempts >= 5) return { ok: false as const, reason: "too_many_attempts" as const };

  if (candidate.code !== hashOtp(code, phone)) {
    await db.otpCode.update({ where: { id: candidate.id }, data: { attempts: { increment: 1 } } });
    return { ok: false as const, reason: "wrong_code" as const };
  }

  await db.otpCode.update({ where: { id: candidate.id }, data: { consumedAt: new Date() } });
  return { ok: true as const };
}

// ---------- Session ----------

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_TTL_SECONDS,
    path: "/",
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload as unknown as SessionPayload;
  } catch {
    return null; // expired or tampered — treat as logged out, don't throw on every page load
  }
}

// Short-lived proof that a phone number just passed OTP verification but has no
// account yet. Returned to the client (not set as a cookie) so the registration
// form can prove "yes, this phone was actually verified" without re-sending an SMS.
export async function issuePhoneVerifiedToken(phone: string) {
  return new SignJWT({ phone, purpose: "phone_verification" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secretKey());
}

export async function verifyPhoneVerifiedToken(token: string, expectedPhone: string) {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.purpose === "phone_verification" && payload.phone === expectedPhone;
  } catch {
    return false;
  }
}

// Admin isn't a separate account type at MVP — it's a phone number allow-list
// checked against a verified session. Simplest thing that could work; revisit
// once there's more than one or two admins.
export async function isAdminSession(session: SessionPayload | null) {
  if (!session) return false;
  const adminPhone = process.env.ADMIN_PHONE;
  return Boolean(adminPhone && session.phone === adminPhone);
}
