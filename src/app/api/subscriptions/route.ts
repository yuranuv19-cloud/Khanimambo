import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { PLAN_PRICING } from "@/lib/constants";

const bodySchema = z.object({
  plan: z.enum(["MONTHLY", "QUARTERLY", "ANNUAL", "FEATURED_ADDON", "TEAM"]),
  paymentMethod: z.enum(["MPESA", "EMOLA", "MKESH", "BANK_TRANSFER", "CASH_DEPOSIT", "CARD"]),
  proofUrl: z.string().url().optional(),
});

// At MVP, M-Pesa/e-Mola payments are confirmed manually by an admin in the
// backoffice (brief section 9.4) — this route just files the claim with proof,
// it never marks a subscription CONFIRMED itself.
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.kind !== "professional") {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const amountMzn = PLAN_PRICING[parsed.data.plan]?.amountMzn ?? 0;

  const subscription = await db.subscription.create({
    data: {
      professionalId: session.id,
      plan: parsed.data.plan,
      amountMzn,
      paymentMethod: parsed.data.paymentMethod,
      proofUrl: parsed.data.proofUrl,
      status: "PENDING_CONFIRMATION",
    },
  });

  return NextResponse.json({ ok: true, subscription });
}
