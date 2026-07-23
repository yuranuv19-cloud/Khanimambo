import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/auth";

const bodySchema = z.object({
  completedServiceId: z.string(),
  clientPhone: z.string().min(6),
  overallRating: z.number().int().min(1).max(5),
  qualityRating: z.number().int().min(1).max(5).optional(),
  punctualityRating: z.number().int().min(1).max(5).optional(),
  priceRating: z.number().int().min(1).max(5).optional(),
  communicationRating: z.number().int().min(1).max(5).optional(),
  cleanlinessRating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(1000).optional(),
  photos: z.array(z.string().url()).max(6).default([]),
});

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const phone = normalizePhone(parsed.data.clientPhone);
  if (!phone) {
    return NextResponse.json({ error: "Número inválido." }, { status: 400 });
  }

  const completedService = await db.completedService.findUnique({
    where: { id: parsed.data.completedServiceId },
    include: { review: true },
  });

  if (!completedService) {
    return NextResponse.json({ error: "Serviço não encontrado." }, { status: 404 });
  }
  // The core anti-fraud rule from brief section 8.1: the reviewer's phone must
  // match the phone the professional recorded when marking the job done — a
  // stranger with the link can't leave a review.
  if (completedService.clientPhone !== phone) {
    return NextResponse.json({ error: "Este número não corresponde a este serviço." }, { status: 403 });
  }
  if (completedService.review) {
    return NextResponse.json({ error: "Este serviço já foi avaliado." }, { status: 409 });
  }

  const review = await db.review.create({
    data: {
      completedServiceId: completedService.id,
      professionalId: completedService.professionalId,
      clientId: completedService.clientId,
      overallRating: parsed.data.overallRating,
      qualityRating: parsed.data.qualityRating,
      punctualityRating: parsed.data.punctualityRating,
      priceRating: parsed.data.priceRating,
      communicationRating: parsed.data.communicationRating,
      cleanlinessRating: parsed.data.cleanlinessRating,
      comment: parsed.data.comment,
      photos: parsed.data.photos,
    },
  });

  return NextResponse.json({ ok: true, review });
}
