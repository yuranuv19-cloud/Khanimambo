import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProfessionalCard } from "@/components/ProfessionalCard";
import { computeWeightedAverage, isFeatured } from "@/lib/ratings";

// This is the page the brief specifically calls out for SEO (section 5.1:
// "/servicos/electricista/maputo — Categoria + cidade (importante para SEO)").
// It must render a real, indexable page even with zero professionals —
// never a 404 — for every city, not just launch cities (see seed.ts note).

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; cidade: string }>;
}): Promise<Metadata> {
  const { categoria, cidade } = await params;
  const [category, city] = await Promise.all([
    db.category.findUnique({ where: { slug: categoria } }),
    db.city.findUnique({ where: { slug: cidade } }),
  ]);
  if (!category || !city) return {};
  return {
    title: `${category.name} em ${city.name}`,
    description: `${category.name} de confiança em ${city.name}, Moçambique — perfis verificados, avaliações reais de clientes.`,
  };
}

export default async function CategoryCityPage({
  params,
}: {
  params: Promise<{ categoria: string; cidade: string }>;
}) {
  const { categoria, cidade } = await params;
  const [category, city] = await Promise.all([
    db.category.findUnique({ where: { slug: categoria } }),
    db.city.findUnique({ where: { slug: cidade } }),
  ]);
  if (!category || !category.isActive || !city) notFound();

  const professionals = await db.professional.findMany({
    where: {
      cityId: city.id,
      status: { in: ["ACTIVE", "TRIAL"] },
      categories: { some: { categoryId: category.id } },
    },
    include: { city: true, reviews: true, subscriptions: true },
  });

  const ranked = professionals
    .map((p) => {
      const { average, count } = computeWeightedAverage(p.reviews);
      return { ...p, ratingAverage: average, ratingCount: count, featured: isFeatured(p.subscriptions) };
    })
    // Section 7.1: "ordenada por avaliação, proximidade e taxa de resposta" —
    // plus section 9.2's paid "Destaque" add-on, which outranks both within its
    // active period. Proximity/response-rate aren't tracked yet (need
    // request-response timestamps first), so rating is the tiebreaker until then.
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return (b.ratingAverage ?? 0) - (a.ratingAverage ?? 0);
    });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-1 text-2xl font-bold text-gray-900">
        {category.name} em {city.name}
      </h1>
      <p className="mb-6 text-gray-600">{ranked.length} profissional(is) disponível(is)</p>

      {ranked.length === 0 ? (
        <div className="rounded-lg bg-gray-50 p-6 text-gray-600">
          <p className="mb-3">Ainda sem profissionais desta categoria em {city.name}.</p>
          <Link
            href={`/pedir-orcamento?categoria=${category.slug}&cidade=${city.slug}`}
            className="inline-block rounded-lg bg-brand-500 px-5 py-3 font-semibold text-white hover:bg-brand-600"
          >
            Peça um orçamento e avisamos assim que houver profissionais
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {ranked.map((p) => (
            <ProfessionalCard
              key={p.id}
              professional={{
                slug: p.slug,
                fullName: p.fullName,
                businessName: p.businessName,
                photoUrl: p.photoUrl,
                bio: p.bio,
                city: p.city,
                zones: p.zones,
                ratingAverage: p.ratingAverage,
                ratingCount: p.ratingCount,
                phoneVerifiedAt: p.phoneVerifiedAt,
                identityVerifiedAt: p.identityVerifiedAt,
                fullyVerifiedAt: p.fullyVerifiedAt,
                featured: p.featured,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
