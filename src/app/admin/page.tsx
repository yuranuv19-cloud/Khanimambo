import { db } from "@/lib/db";

export default async function AdminResumoPage() {
  const [pendingProfessionals, pendingSubscriptions, flaggedReviews, openRequests, activeProfessionals] =
    await Promise.all([
      db.professional.count({ where: { status: "PENDING" } }),
      db.subscription.count({ where: { status: "PENDING_CONFIRMATION" } }),
      db.review.count({ where: { status: "FLAGGED" } }),
      db.serviceRequest.count({ where: { status: "OPEN" } }),
      db.professional.count({ where: { status: { in: ["ACTIVE", "TRIAL"] } } }),
    ]);

  const cards = [
    { label: "Profissionais a aprovar", value: pendingProfessionals, href: "/admin/profissionais" },
    { label: "Pagamentos a confirmar", value: pendingSubscriptions, href: "/admin/subscricoes" },
    { label: "Avaliações denunciadas", value: flaggedReviews, href: "/admin/avaliacoes" },
    { label: "Pedidos de orçamento abertos", value: openRequests, href: "#" },
    { label: "Profissionais activos", value: activeProfessionals, href: "#" },
  ];

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-gray-900">Resumo</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-gray-200 p-4">
            <p className="text-2xl font-bold text-gray-900">{c.value}</p>
            <p className="text-sm text-gray-500">{c.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
