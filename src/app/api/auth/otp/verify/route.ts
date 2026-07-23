import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { normalizePhone, verifyOtp, createSession, issuePhoneVerifiedToken } from "@/lib/auth";
import { db } from "@/lib/db";

const bodySchema = z.object({ phone: z.string().min(6), code: z.string().length(6) });

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const phone = normalizePhone(parsed.data.phone);
  if (!phone) {
    return NextResponse.json({ error: "Número inválido." }, { status: 400 });
  }

  const result = await verifyOtp(phone, parsed.data.code);
  if (!result.ok) {
    const messages: Record<string, string> = {
      expired_or_missing: "Código expirado. Peça um novo.",
      too_many_attempts: "Demasiadas tentativas. Peça um novo código.",
      wrong_code: "Código incorrecto.",
    };
    return NextResponse.json({ error: messages[result.reason] }, { status: 400 });
  }

  const professional = await db.professional.findUnique({ where: { phone } });
  if (professional) {
    if (!professional.phoneVerifiedAt) {
      await db.professional.update({ where: { id: professional.id }, data: { phoneVerifiedAt: new Date() } });
    }
    await createSession({ kind: "professional", id: professional.id, phone });
    return NextResponse.json({ status: "professional", redirect: "/painel" });
  }

  const client = await db.client.findUnique({ where: { phone } });
  if (client) {
    await createSession({ kind: "client", id: client.id, phone });
    return NextResponse.json({ status: "client", redirect: "/minha-conta/pedidos" });
  }

  // No account yet — hand back proof-of-verification so the registration form
  // doesn't need to send another SMS.
  const phoneVerifiedToken = await issuePhoneVerifiedToken(phone);
  return NextResponse.json({ status: "new", phoneVerifiedToken });
}
