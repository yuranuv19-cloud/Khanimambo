import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { normalizePhone, verifyPhoneVerifiedToken, createSession } from "@/lib/auth";

// Kept deliberately minimal — brief section 7.3: "Regista-se (nome, telefone,
// categoria, zona) — leva menos de 3 minutos." Bio, photos, pricing, BI upload
// all happen afterwards in /painel/perfil, not here.
const bodySchema = z.object({
  phone: z.string().min(6),
  phoneVerifiedToken: z.string(),
  fullName: z.string().min(2).max(100),
  categorySlug: z.string(),
  citySlug: z.string(),
  zones: z.array(z.string()).max(10).default([]),
});

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const phone = normalizePhone(parsed.data.phone);
  if (!phone) {
    return NextResponse.json({ error: "Número inválido." }, { status: 400 });
  }

  const tokenOk = await verifyPhoneVerifiedToken(parsed.data.phoneVerifiedToken, phone);
  if (!tokenOk) {
    return NextResponse.json({ error: "Verificação de telefone expirada. Peça um novo código." }, { status: 401 });
  }

  const existing = await db.professional.findUnique({ where: { phone } });
  if (existing) {
    return NextResponse.json({ error: "Já existe um perfil com este número." }, { status: 409 });
  }

  const [category, city] = await Promise.all([
    db.category.findUnique({ where: { slug: parsed.data.categorySlug } }),
    db.city.findUnique({ where: { slug: parsed.data.citySlug } }),
  ]);
  if (!category || !city) {
    return NextResponse.json({ error: "Categoria ou cidade inválida." }, { status: 400 });
  }

  const baseSlug = slugify(parsed.data.fullName) || "profissional";
  let slug = baseSlug;
  let suffix = 1;
  while (await db.professional.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${++suffix}`;
  }

  const professional = await db.professional.create({
    data: {
      slug,
      fullName: parsed.data.fullName,
      phone,
      cityId: city.id,
      zones: parsed.data.zones,
      status: "PENDING", // admin must approve before the profile goes live (brief section 14 risk mitigation)
      phoneVerifiedAt: new Date(), // already proven via the OTP step
      categories: { create: { categoryId: category.id, isPrimary: true } },
    },
  });

  await createSession({ kind: "professional", id: professional.id, phone });

  return NextResponse.json({ ok: true, slug: professional.slug, redirect: "/painel" });
}
