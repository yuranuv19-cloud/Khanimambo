import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.kind !== "professional") {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await params;
  const item = await db.portfolioItem.findUnique({ where: { id } });

  // Ownership check — without this, any logged-in professional could delete any
  // other professional's portfolio item just by guessing an id.
  if (!item || item.professionalId !== session.id) {
    return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  }

  await db.portfolioItem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
