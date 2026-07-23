import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const bodySchema = z.object({ message: z.string().min(1).max(1000) });

// One response per review, ever (brief section 8.1: "uma vez a cada avaliação") —
// enforced by the unique constraint on ReviewResponse.reviewId, not just UI convention.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.kind !== "professional") {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await params;
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Escreva uma resposta." }, { status: 400 });
  }

  const review = await db.review.findUnique({ where: { id } });
  if (!review || review.professionalId !== session.id) {
    return NextResponse.json({ error: "Avaliação não encontrada." }, { status: 404 });
  }

  try {
    const response = await db.reviewResponse.create({
      data: { reviewId: id, professionalId: session.id, message: parsed.data.message },
    });
    return NextResponse.json({ ok: true, response });
  } catch {
    return NextResponse.json({ error: "Já respondeu a esta avaliação." }, { status: 409 });
  }
}
