import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, isAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { TRIAL_DAYS } from "@/lib/constants";

const bodySchema = z.object({ action: z.enum(["approve", "reject", "identity_verify", "full_verify"]) });

// Every admin route re-checks isAdminSession itself — the layout guard only
// protects page renders, not API calls made directly.
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!(await isAdminSession(session))) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 403 });
  }

  const { id } = await params;
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Acção inválida." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  switch (parsed.data.action) {
    case "approve":
      data.status = "TRIAL";
      data.trialEndsAt = new Date(Date.now() + TRIAL_DAYS * 86_400_000);
      break;
    case "reject":
      data.status = "REJECTED";
      break;
    case "identity_verify":
      data.identityVerifiedAt = new Date();
      break;
    case "full_verify":
      // Section 6.2: BI + NUIT + 2 referências contactadas — the "2 referências"
      // step happens off-platform (a phone call by the team), this just records
      // that it was done.
      data.fullyVerifiedAt = new Date();
      break;
  }

  const professional = await db.professional.update({ where: { id }, data });
  return NextResponse.json({ ok: true, professional });
}
