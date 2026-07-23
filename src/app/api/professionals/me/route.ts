import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const bodySchema = z.object({
  businessName: z.string().max(150).optional().nullable(),
  photoUrl: z.string().url().optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
  yearsExperience: z.number().int().min(0).max(70).optional().nullable(),
  languages: z.array(z.enum(["PORTUGUES", "CHANGANA", "RONGA", "SENA", "MACUA", "NDAU", "INGLES"])).optional(),
  zones: z.array(z.string().max(100)).max(10).optional(),
  travelRadiusKm: z.number().int().min(0).max(500).optional().nullable(),
  availableDays: z.array(z.string()).optional(),
  doesUrgentWork: z.boolean().optional(),
  hasOwnTransport: z.boolean().optional(),
  hasOwnTools: z.boolean().optional(),
  worksAlone: z.boolean().optional(),
  teamSize: z.number().int().min(0).max(200).optional().nullable(),
  visitFeeMzn: z.number().int().min(0).optional().nullable(),
  hourlyRateMzn: z.number().int().min(0).optional().nullable(),
  dailyRateMzn: z.number().int().min(0).optional().nullable(),
  freeQuote: z.boolean().optional(),
  // Private — verification only, never returned to any public endpoint.
  biNumber: z.string().max(50).optional().nullable(),
  nuit: z.string().max(50).optional().nullable(),
  alvaraUrl: z.string().url().optional().nullable(),
});

export async function GET() {
  const session = await getSession();
  if (!session || session.kind !== "professional") {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const professional = await db.professional.findUniqueOrThrow({ where: { id: session.id } });
  return NextResponse.json(professional);
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.kind !== "professional") {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  // session.id scopes the update to the logged-in professional's own row only —
  // there is no professionalId in the request body, so there's nothing to spoof.
  const updated = await db.professional.update({
    where: { id: session.id },
    data: parsed.data,
  });

  return NextResponse.json({ ok: true, professional: updated });
}
