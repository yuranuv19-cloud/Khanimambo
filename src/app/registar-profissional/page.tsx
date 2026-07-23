import type { Metadata } from "next";
import { db } from "@/lib/db";
import { RegistrationForm } from "@/components/RegistrationForm";

export const metadata: Metadata = {
  title: "Sou profissional",
  description: "Crie o seu perfil no Kanimambo Serviços e receba pedidos de clientes na sua zona.",
};

export default async function RegistarProfissionalPage() {
  const [categories, cities] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.city.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="mb-1 text-2xl font-bold text-gray-900">Crie o seu perfil</h1>
      <p className="mb-6 text-gray-600">Menos de 3 minutos. Sem palavra-passe.</p>
      <RegistrationForm categories={categories} cities={cities} />
    </div>
  );
}
