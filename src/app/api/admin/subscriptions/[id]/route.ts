import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, isAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";

const bodySchema = z.object({ action: z.enum(["confirm", "reject"]) });

const PLAN_DURATION_DAYS: Record<string, number> = {
  MONTHLY: 30,
  QUARTERLY: 90,
  ANNUAL: 365,
  FEATURED_ADDON: 30,
  TEAM: 30,
};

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

  const subscription = await db.subscription.findUnique({ where: { id } });
  if (!subscription) {
    return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  }

  if (parsed.data.action === "reject") {
    await db.subscription.update({ where: { id }, data: { status: "REJECTED" } });
    return NextResponse.json({ ok: true });
  }

  const periodStart = new Date();
  const periodEnd = new Date(periodStart.getTime() + (PLAN_DURATION_DAYS[subscription.plan] ?? 30) * 86_400_000);

  await db.$transaction([
    db.subscription.update({
      where: { id },
      data: {
        status: "CONFIRMED",
        periodStart,
        periodEnd,
        confirmedByAdminPhone: session!.phone,
        confirmedAt: new Date(),
      },
    }),
    // FEATURED_ADDON is a paid add-on, not a base plan — it shouldn't flip a
    // TEAM/ANNUAL professional's status. It boosts search ranking instead,
    // read live from periodEnd in src/lib/ratings.ts (isFeatured).
    ...(subscription.plan === "FEATURED_ADDON"
      ? []
      : [db.professional.update({ where: { id: subscription.professionalId }, data: { status: "ACTIVE" } })]),
  ]);

  return NextResponse.json({ ok: true });
}
