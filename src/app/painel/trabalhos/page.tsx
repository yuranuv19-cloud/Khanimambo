import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { PortfolioManager } from "@/components/PortfolioManager";

export default async function PainelTrabalhosPage() {
  const session = await getSession();
  const items = await db.portfolioItem.findMany({
    where: { professionalId: session!.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="mb-1 text-xl font-bold text-gray-900">Trabalhos que já fez</h1>
      <p className="mb-4 text-gray-600">
        Antes de haver avaliações, é o portefólio que gera confiança nos clientes.
      </p>
      <PortfolioManager initialItems={items} />
    </div>
  );
}
