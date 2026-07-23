import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const bodySchema = z.object({
  message: z.string().max(1000).optional(),
  priceQuote: z.number().int().min(0).optional(),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.kind !== "professional") {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  // Only ACTIVE/TRIAL professionals can respond — this is the whole point of the
  // subscription (brief section 9.1: "recebe pedidos ilimitados").
  const professional = await db.professional.findUniqueOrThrow({ where: { id: session.id } });
  if (!["ACTIVE", "TRIAL"].includes(professional.status)) {
    return NextResponse.json({ error: "O seu perfil ainda não está activo." }, { status: 403 });
  }

  const { id } = await params;
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const request = await db.serviceRequest.findUnique({ where: { id } });
  if (!request) {
    return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  }

  try {
    await db.serviceRequestResponse.create({
      data: {
        serviceRequestId: id,
        professionalId: session.id,
        message: parsed.data.message,
        priceQuote: parsed.data.priceQuote,
      },
    });
  } catch {
    // Unique constraint on (serviceRequestId, professionalId) — already responded.
    return NextResponse.json({ error: "Já respondeu a este pedido." }, { status: 409 });
  }

  await db.serviceRequest.update({ where: { id }, data: { status: "MATCHED" } });

  return NextResponse.json({ ok: true, clientPhone: request.clientPhone, clientName: request.clientName });
}
