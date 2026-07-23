import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, isAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";

const bodySchema = z.object({ action: z.enum(["remove", "restore"]) });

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

  // Never hard-deleted (brief section 8.1: "Avaliações não podem ser apagadas
  // pelo profissional — só denunciadas e analisadas pela equipa") — REMOVED is a
  // status, kept for audit, not a row deletion.
  await db.review.update({
    where: { id },
    data: { status: parsed.data.action === "remove" ? "REMOVED" : "PUBLISHED" },
  });

  return NextResponse.json({ ok: true });
}
