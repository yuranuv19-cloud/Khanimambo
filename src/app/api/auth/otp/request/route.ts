import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { normalizePhone, issueOtp } from "@/lib/auth";
import { db } from "@/lib/db";

const bodySchema = z.object({ phone: z.string().min(6) });

// Simple in-memory rate limit — one request per phone per 60s. Not distributed
// (fine on a single Vercel instance at MVP scale; revisit if this ever runs on
// multiple regions/instances, since it would reset per instance).
const lastRequestAt = new Map<string, number>();

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Número inválido." }, { status: 400 });
  }

  const phone = normalizePhone(parsed.data.phone);
  if (!phone) {
    return NextResponse.json({ error: "Número inválido. Use um número moçambicano ou, para outros países, inclua o +indicativo." }, { status: 400 });
  }

  const last = lastRequestAt.get(phone);
  if (last && Date.now() - last < 60_000) {
    return NextResponse.json({ error: "Aguarde um pouco antes de pedir outro código." }, { status: 429 });
  }
  lastRequestAt.set(phone, Date.now());

  await issueOtp(phone);

  // Tell the client whether this phone already has an account, so the UI can
  // route to login vs. registration after the code is verified.
  const [professional, client] = await Promise.all([
    db.professional.findUnique({ where: { phone }, select: { id: true } }),
    db.client.findUnique({ where: { phone }, select: { id: true } }),
  ]);

  return NextResponse.json({ ok: true, hasAccount: Boolean(professional || client) });
}
