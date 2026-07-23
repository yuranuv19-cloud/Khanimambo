import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const bodySchema = z.object({
  title: z.string().min(2).max(150),
  categorySlug: z.string().optional(),
  photos: z.array(z.string().url()).min(1).max(6),
  zone: z.string().max(100).optional(),
  monthYear: z.string().max(20).optional(),
  description: z.string().max(500).optional(),
  approxValueMzn: z.number().int().min(0).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.kind !== "professional") {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Verifique os dados do trabalho." }, { status: 400 });
  }

  const category = parsed.data.categorySlug
    ? await db.category.findUnique({ where: { slug: parsed.data.categorySlug } })
    : null;

  const item = await db.portfolioItem.create({
    data: {
      professionalId: session.id,
      title: parsed.data.title,
      categoryId: category?.id,
      photos: parsed.data.photos,
      zone: parsed.data.zone,
      monthYear: parsed.data.monthYear,
      description: parsed.data.description,
      approxValueMzn: parsed.data.approxValueMzn,
    },
  });

  return NextResponse.json({ ok: true, item });
}
