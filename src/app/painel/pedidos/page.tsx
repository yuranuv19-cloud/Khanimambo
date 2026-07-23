import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { RequestResponder } from "@/components/RequestResponder";
import { MarkCompleteButton } from "@/components/MarkCompleteButton";

export default async function PainelPedidosPage() {
  const session = await getSession();
  const professional = await db.professional.findUniqueOrThrow({
    where: { id: session!.id },
    include: { categories: true },
  });
  const categoryIds = professional.categories.map((c) => c.categoryId);

  const [directRequests, broadcastRequests] = await Promise.all([
    db.serviceRequest.findMany({
      where: { directProfessionalId: professional.id },
      orderBy: { createdAt: "desc" },
      include: { category: true, city: true, completedService: true },
    }),
    db.serviceRequest.findMany({
      where: {
        status: "OPEN",
        cityId: professional.cityId,
        categoryId: { in: categoryIds },
        directProfessionalId: null,
        responses: { none: { professionalId: professional.id } },
      },
      orderBy: { createdAt: "desc" },
      include: { category: true, city: true },
    }),
    // Broadcast requests this professional already responded to, so the "mark
    // as completed" action stays reachable after they leave the OPEN list above.
  ]);

  const respondedRequests = await db.serviceRequest.findMany({
    where: {
      responses: { some: { professionalId: professional.id } },
      directProfessionalId: null,
    },
    orderBy: { createdAt: "desc" },
    include: { category: true, city: true, completedService: true },
  });

  return (
    <div className="space-y-10">
      <section>
        <h1 className="mb-1 text-xl font-bold text-gray-900">Pedidos directos ao seu perfil</h1>
        <p className="mb-4 text-sm text-gray-500">
          Clientes que viram o seu perfil e pediram para falar consigo.
        </p>
        {directRequests.length === 0 ? (
          <p className="text-gray-500">Ainda sem pedidos.</p>
        ) : (
          <ul className="space-y-3">
            {directRequests.map((r) => (
              <li key={r.id} className="rounded-lg border border-gray-200 p-4">
                <p className="font-medium text-gray-900">{r.clientName}</p>
                <p className="text-sm text-gray-600">{r.description}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {r.category.name} · {r.city.name} ·{" "}
                  {new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium" }).format(r.createdAt)}
                </p>
                <div className="mt-2">
                  {r.completedService ? (
                    <span className="text-xs font-medium text-leaf-700">✓ Marcado como concluído</span>
                  ) : (
                    <MarkCompleteButton requestId={r.id} clientPhone={r.clientPhone} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {respondedRequests.length > 0 && (
        <section>
          <h2 className="mb-1 text-xl font-bold text-gray-900">Pedidos de orçamento respondidos</h2>
          <p className="mb-4 text-sm text-gray-500">
            Marque como concluído quando o trabalho terminar para poder pedir uma avaliação.
          </p>
          <ul className="space-y-3">
            {respondedRequests.map((r) => (
              <li key={r.id} className="rounded-lg border border-gray-200 p-4">
                <p className="text-sm text-gray-600">{r.description}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {r.category.name} · {r.city.name}
                  {r.zone ? ` · ${r.zone}` : ""}
                </p>
                <div className="mt-2">
                  {r.completedService ? (
                    <span className="text-xs font-medium text-leaf-700">✓ Marcado como concluído</span>
                  ) : (
                    <MarkCompleteButton requestId={r.id} clientPhone={r.clientPhone} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-1 text-xl font-bold text-gray-900">Pedidos de orçamento na sua zona</h2>
        <p className="mb-4 text-sm text-gray-500">
          Responda para revelar o WhatsApp do cliente e enviar a sua proposta.
        </p>
        {broadcastRequests.length === 0 ? (
          <p className="text-gray-500">Sem pedidos abertos na sua categoria/cidade neste momento.</p>
        ) : (
          <ul className="space-y-3">
            {broadcastRequests.map((r) => (
              <li key={r.id} className="rounded-lg border border-gray-200 p-4">
                <p className="text-sm text-gray-600">{r.description}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {r.category.name} · {r.city.name}
                  {r.zone ? ` · ${r.zone}` : ""} · {r.urgency === "URGENTE" ? "Urgente" : "Normal"}
                </p>
                <RequestResponder requestId={r.id} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
