import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/auth";

const bodySchema = z.object({
  clientName: z.string().min(2).max(100),
  clientPhone: z.string().min(6),
  message: z.string().min(1).max(1000),
});

// Reveals a professional's contact only after recording the lead — this route
// IS the gate described in brief section 17 Q4, not just UI decoration.
export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const phone = normalizePhone(parsed.data.clientPhone);
  if (!phone) {
    return NextResponse.json({ error: "Número de telefone inválido." }, { status: 400 });
  }

  const professional = await db.professional.findUnique({
    where: { slug },
    include: { categories: { orderBy: { isPrimary: "desc" }, take: 1 } },
  });

  if (!professional || !["ACTIVE", "TRIAL"].includes(professional.status)) {
    return NextResponse.json({ error: "Profissional não encontrado." }, { status: 404 });
  }

  const primaryCategoryId = professional.categories[0]?.categoryId;
  if (!primaryCategoryId) {
    // Data integrity issue (professional with no category shouldn't be ACTIVE/TRIAL),
    // but fail loudly rather than writing a broken ServiceRequest row.
    return NextResponse.json({ error: "Perfil incompleto." }, { status: 409 });
  }

  const client = await db.client.upsert({
    where: { phone },
    update: { name: parsed.data.clientName },
    create: { phone, name: parsed.data.clientName },
  });

  await db.serviceRequest.create({
    data: {
      clientId: client.id,
      clientPhone: phone,
      clientName: parsed.data.clientName,
      categoryId: primaryCategoryId,
      cityId: professional.cityId,
      description: parsed.data.message,
      directProfessionalId: professional.id,
      status: "MATCHED",
    },
  });

  return NextResponse.json({ whatsapp: professional.whatsapp || professional.phone });
}
