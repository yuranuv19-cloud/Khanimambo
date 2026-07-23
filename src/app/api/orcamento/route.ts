import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/auth";

// The broadcast quote-request flow (brief section 7.2) — this is "o mais valioso":
// the concrete, monthly proof that the 500 MZN subscription generates real work.
const bodySchema = z.object({
  clientName: z.string().min(2).max(100),
  clientPhone: z.string().min(6),
  categorySlug: z.string(),
  citySlug: z.string(),
  zone: z.string().max(100).optional(),
  description: z.string().min(10).max(2000),
  photos: z.array(z.string().url()).max(6).default([]),
  urgency: z.enum(["NORMAL", "URGENTE"]).default("NORMAL"),
});

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Verifique os dados do pedido." }, { status: 400 });
  }

  const phone = normalizePhone(parsed.data.clientPhone);
  if (!phone) {
    return NextResponse.json({ error: "Número de telefone inválido." }, { status: 400 });
  }

  const [category, city] = await Promise.all([
    db.category.findUnique({ where: { slug: parsed.data.categorySlug } }),
    db.city.findUnique({ where: { slug: parsed.data.citySlug } }),
  ]);
  if (!category || !city) {
    return NextResponse.json({ error: "Categoria ou cidade inválida." }, { status: 400 });
  }

  const client = await db.client.upsert({
    where: { phone },
    update: { name: parsed.data.clientName },
    create: { phone, name: parsed.data.clientName },
  });

  const request = await db.serviceRequest.create({
    data: {
      clientId: client.id,
      clientPhone: phone,
      clientName: parsed.data.clientName,
      categoryId: category.id,
      cityId: city.id,
      zone: parsed.data.zone,
      description: parsed.data.description,
      photos: parsed.data.photos,
      urgency: parsed.data.urgency,
    },
  });

  // TODO(fase 2): notify matching active professionals in this category+city by
  // WhatsApp automatically (brief section 7.2 step 2). At MVP volume, the
  // backoffice can see new OPEN requests and relay them manually.

  return NextResponse.json({ ok: true, requestId: request.id });
}
