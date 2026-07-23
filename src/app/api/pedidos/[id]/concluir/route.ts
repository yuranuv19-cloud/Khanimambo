import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

// This is the gate the whole review system depends on (brief section 8.1: "só
// se pode avaliar depois de um serviço registado e marcado como concluído").
// Only the professional who owns the request can mark it done — a client
// can't self-certify their own review eligibility.
export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.kind !== "professional") {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await params;
  const request = await db.serviceRequest.findUnique({
    where: { id },
    include: { completedService: true },
  });

  if (!request) {
    return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  }
  if (request.completedService) {
    return NextResponse.json({ error: "Já marcado como concluído." }, { status: 409 });
  }

  // Ownership check: either a direct request to this professional, or a
  // broadcast request this professional actually responded to.
  const isDirectOwner = request.directProfessionalId === session.id;
  const hasResponded = isDirectOwner
    ? true
    : Boolean(
        await db.serviceRequestResponse.findUnique({
          where: { serviceRequestId_professionalId: { serviceRequestId: id, professionalId: session.id } },
        })
      );
  if (!hasResponded) {
    return NextResponse.json({ error: "Não autorizado para este pedido." }, { status: 403 });
  }

  const completedService = await db.completedService.create({
    data: {
      professionalId: session.id,
      clientId: request.clientId,
      clientPhone: request.clientPhone,
      categoryId: request.categoryId,
      source: isDirectOwner ? "VIA_PERFIL" : "VIA_ORCAMENTO",
      serviceRequestId: id,
    },
  });

  await db.serviceRequest.update({ where: { id }, data: { status: "CLOSED" } });

  // TODO(fase 2): send the 24h-later WhatsApp review reminder automatically
  // (brief section 8.2). At MVP volume, share the /avaliar link manually.
  return NextResponse.json({
    ok: true,
    reviewUrl: `/avaliar/${completedService.id}?phone=${encodeURIComponent(request.clientPhone)}`,
  });
}
