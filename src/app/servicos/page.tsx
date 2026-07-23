import type { Metadata } from "next";
import { db } from "@/lib/db";
import { CategoryGrid } from "@/components/CategoryGrid";

export const metadata: Metadata = {
  title: "Todos os serviços",
  description: "Veja todas as categorias de profissionais disponíveis no Kanimambo Serviços.",
};

export default async function ServicosPage() {
  const categories = await db.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Todos os serviços</h1>
      <CategoryGrid categories={categories} />
    </div>
  );
}
