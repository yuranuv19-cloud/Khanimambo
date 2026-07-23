import Link from "next/link";
import { db } from "@/lib/db";
import { SearchBar } from "@/components/SearchBar";
import { CategoryGrid } from "@/components/CategoryGrid";
import { ProfessionalCard } from "@/components/ProfessionalCard";
import { computeWeightedAverage } from "@/lib/ratings";

export default async function HomePage() {
  const [categories, cities, activeProfessionals] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.city.findMany({ orderBy: { name: "asc" } }),
    db.professional.findMany({
      where: { status: { in: ["ACTIVE", "TRIAL"] } },
      include: { city: true, reviews: true },
      take: 6,
    }),
  ]);

  // "Destaques" = highest weighted rating among active professionals — computed
  // here rather than stored, so it can never go stale (brief section 6.1).
  const destaques = activeProfessionals
    .map((p) => {
      const { average, count } = computeWeightedAverage(p.reviews);
      return { ...p, ratingAverage: average, ratingCount: count };
    })
    .sort((a, b) => (b.ratingAverage ?? 0) - (a.ratingAverage ?? 0))
    .slice(0, 3);

  return (
    <div>
      <section className="bg-gradient-to-b from-brand-50 to-white px-4 pb-10 pt-8">
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Encontre o profissional certo, perto de si.
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-gray-600">
            Electricistas, canalizadores, mecânicos, técnicos de frio e muito mais —
            verificados e avaliados por outros clientes.
          </p>

          <div className="mx-auto mt-6 max-w-2xl">
            <SearchBar categories={categories} cities={cities} />
          </div>

          <Link
            href="/registar-profissional"
            className="mt-4 inline-block text-sm font-medium text-brand-600 underline underline-offset-2"
          >
            É profissional? Crie o seu perfil →
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Serviços</h2>
        <CategoryGrid categories={categories} />
      </section>

      {destaques.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-10">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Profissionais em destaque</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {destaques.map((p) => (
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
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
