import type { Metadata } from "next";
import { db } from "@/lib/db";
import { OrcamentoForm } from "@/components/OrcamentoForm";

export const metadata: Metadata = {
  title: "Pedir orçamento",
  description: "Descreva o seu problema e receba propostas de profissionais na sua zona.",
};

export default async function PedirOrcamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; cidade?: string }>;
}) {
  const { categoria, cidade } = await searchParams;
  const [categories, cities] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.city.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="mb-1 text-2xl font-bold text-gray-900">Pedir orçamento</h1>
      <p className="mb-6 text-gray-600">
        Descreva o que precisa — vamos avisar os profissionais certos na sua zona.
      </p>
      <OrcamentoForm categories={categories} cities={cities} initialCategory={categoria} initialCity={cidade} />
    </div>
  );
}
