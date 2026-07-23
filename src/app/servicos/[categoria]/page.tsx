import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria } = await params;
  const category = await db.category.findUnique({ where: { slug: categoria } });
  if (!category) return {};
  return {
    title: category.name,
    description: `Encontre um ${category.name.toLowerCase()} de confiança perto de si em Moçambique.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const category = await db.category.findUnique({ where: { slug: categoria } });
  if (!category || !category.isActive) notFound();

  // Only show cities where at least one active professional in this category exists —
  // an empty city page reached by a direct link is fine for SEO, but we shouldn't
  // advertise dead links from here.
  const cities = await db.city.findMany({
    where: {
      professionals: {
        some: {
          status: { in: ["ACTIVE", "TRIAL"] },
          categories: { some: { categoryId: category.id } },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">{category.name}</h1>
      <p className="mb-6 text-gray-600">Escolha a sua cidade para ver os profissionais disponíveis.</p>

      {cities.length === 0 ? (
        <p className="rounded-lg bg-gray-50 p-6 text-gray-600">
          Ainda não temos profissionais desta categoria registados. Peça um orçamento e
          avisamos os próximos profissionais a registarem-se na sua zona.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {cities.map((city) => (
            <Link
              key={city.slug}
              href={`/servicos/${category.slug}/${city.slug}`}
              className="tap-target flex items-center justify-center rounded-lg border border-gray-200 bg-white px-3 py-4 text-center font-medium text-gray-800 hover:border-brand-300 hover:bg-brand-50"
            >
              {city.name}
            </Link>
          ))}
        </div>
      )}

      <Link
        href={`/pedir-orcamento?categoria=${category.slug}`}
        className="mt-8 inline-block rounded-lg bg-brand-500 px-5 py-3 font-semibold text-white hover:bg-brand-600"
      >
        Pedir orçamento de {category.name.toLowerCase()}
      </Link>
    </div>
  );
}
