import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { RatingStars } from "@/components/RatingStars";
import { VerificationBadges } from "@/components/VerificationBadges";
import { ContactReveal } from "@/components/ContactReveal";
import { computeWeightedAverage, computeBadges } from "@/lib/ratings";
import { LANGUAGE_LABELS } from "@/lib/constants";

async function getProfessional(slug: string) {
  return db.professional.findUnique({
    where: { slug },
    include: {
      city: true,
      categories: { include: { category: true } },
      portfolioItems: { orderBy: { createdAt: "desc" }, take: 12 },
      reviews: {
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
        include: { response: true },
        take: 20,
      },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const professional = await getProfessional(slug);
  if (!professional) return {};
  return {
    title: professional.businessName || professional.fullName,
    description: professional.bio ?? `${professional.fullName} em ${professional.city.name}.`,
  };
}

export default async function ProfessionalProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const professional = await getProfessional(slug);

  if (!professional || !["ACTIVE", "TRIAL"].includes(professional.status)) notFound();

  const { average, count } = computeWeightedAverage(professional.reviews);
  const badges = computeBadges(professional, average, count);
  const referenceReviews = professional.reviews.filter((r) => r.isReference);
  const realReviews = professional.reviews.filter((r) => !r.isReference);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-gray-100">
          {professional.photoUrl ? (
            <Image src={professional.photoUrl} alt={professional.fullName} fill sizes="96px" className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-gray-400">
              {professional.fullName.charAt(0)}
            </div>
          )}
        </div>

        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">
            {professional.businessName || professional.fullName}
          </h1>
          <p className="text-gray-500">
            {professional.city.name}
            {professional.zones.length > 0 ? ` · ${professional.zones.join(", ")}` : ""}
          </p>
          <div className="mt-1">
            <RatingStars average={average} count={count} size="lg" />
          </div>
          <div className="mt-2">
            <VerificationBadges badges={badges} />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {professional.categories.map((pc) => (
              <span key={pc.categoryId} className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                {pc.category.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {professional.bio && <p className="mt-6 text-gray-700">{professional.bio}</p>}

      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
        {professional.yearsExperience != null && (
          <div>
            <dt className="text-gray-500">Experiência</dt>
            <dd className="font-medium text-gray-900">{professional.yearsExperience} anos</dd>
          </div>
        )}
        {professional.languages.length > 0 && (
          <div>
            <dt className="text-gray-500">Idiomas</dt>
            <dd className="font-medium text-gray-900">
              {professional.languages.map((l) => LANGUAGE_LABELS[l] ?? l).join(", ")}
            </dd>
          </div>
        )}
        {professional.freeQuote && (
          <div>
            <dt className="text-gray-500">Orçamento</dt>
            <dd className="font-medium text-gray-900">Gratuito</dd>
          </div>
        )}
        {professional.visitFeeMzn != null && (
          <div>
            <dt className="text-gray-500">Visita/diagnóstico</dt>
            <dd className="font-medium text-gray-900">{professional.visitFeeMzn} MZN</dd>
          </div>
        )}
        {professional.doesUrgentWork && (
          <div>
            <dt className="text-gray-500">Urgências</dt>
            <dd className="font-medium text-gray-900">Disponível fora de horas</dd>
          </div>
        )}
      </dl>

      <div className="mt-8">
        <ContactReveal professionalSlug={professional.slug} professionalName={professional.fullName} />
      </div>

      {professional.portfolioItems.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">Trabalhos que já fez</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {professional.portfolioItems.map((item) => (
              <div key={item.id} className="overflow-hidden rounded-lg border border-gray-200">
                {item.photos[0] && (
                  <div className="relative aspect-square bg-gray-100">
                    <Image src={item.photos[0]} alt={item.title} fill sizes="200px" className="object-cover" />
                  </div>
                )}
                <div className="p-2">
                  <p className="truncate text-sm font-medium text-gray-800">{item.title}</p>
                  {item.zone && <p className="text-xs text-gray-500">{item.zone}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">Avaliações</h2>
        {realReviews.length === 0 && referenceReviews.length === 0 && (
          <p className="text-gray-500">Ainda sem avaliações.</p>
        )}

        <div className="space-y-4">
          {realReviews.map((review) => (
            <div key={review.id} className="rounded-lg border border-gray-200 p-4">
              <RatingStars average={review.overallRating} count={1} />
              {review.comment && <p className="mt-2 text-gray-700">{review.comment}</p>}
              <p className="mt-1 text-xs text-gray-400">
                {new Intl.DateTimeFormat("pt-PT", { dateStyle: "long" }).format(review.createdAt)}
              </p>
              {review.response && (
                <div className="mt-2 rounded-lg bg-gray-50 p-3 text-sm">
                  <p className="font-medium text-gray-800">Resposta do profissional</p>
                  <p className="text-gray-600">{review.response.message}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {referenceReviews.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium text-gray-500">
              Referências (clientes anteriores indicados pelo profissional — não verificadas)
            </p>
            <div className="space-y-3">
              {referenceReviews.map((review) => (
                <div key={review.id} className="rounded-lg border border-dashed border-gray-300 p-3 text-sm text-gray-600">
                  {review.comment}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
