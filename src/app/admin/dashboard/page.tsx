import { db } from "@/lib/db";
import { computeMrr, computeRenewalRate, computeResponseStats } from "@/lib/dashboard";
import { computeWeightedAverage } from "@/lib/ratings";

const WEEK_MS = 7 * 86_400_000;

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

function formatMzn(n: number) {
  return `${n.toLocaleString("pt-PT")} MZN`;
}

function formatPercent(n: number | null) {
  return n === null ? "—" : `${Math.round(n * 100)}%`;
}

export default async function AdminDashboardPage() {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - WEEK_MS);

  const [professionals, subscriptions, requests, reviews] = await Promise.all([
    db.professional.findMany({
      select: { id: true, status: true, createdAt: true },
    }),
    db.subscription.findMany({
      select: { professionalId: true, plan: true, amountMzn: true, status: true, periodStart: true, periodEnd: true, confirmedAt: true },
    }),
    db.serviceRequest.findMany({
      select: { createdAt: true, responses: { select: { createdAt: true } } },
    }),
    db.review.findMany({
      where: { status: "PUBLISHED" },
      select: { overallRating: true, createdAt: true, isReference: true, status: true },
    }),
  ]);

  const newProfessionalsThisWeek = professionals.filter((p) => p.createdAt >= weekAgo).length;

  const newPayingThisWeek = new Set(
    subscriptions
      .filter((s) => s.status === "CONFIRMED" && s.plan !== "FEATURED_ADDON" && s.confirmedAt && s.confirmedAt >= weekAgo)
      .map((s) => s.professionalId)
  ).size;

  const requestsThisWeek = requests.filter((r) => r.createdAt >= weekAgo);
  const responseStatsAllTime = computeResponseStats(requests);
  const responseStatsThisWeek = computeResponseStats(requestsThisWeek);

  const mrr = computeMrr(subscriptions);
  const renewal = computeRenewalRate(subscriptions);

  const ratingStats = computeWeightedAverage(reviews, now);
  const reviewsThisWeek = reviews.filter((r) => !r.isReference && r.createdAt >= weekAgo).length;

  const statusCounts = professionals.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] ?? 0) + 1;
    return acc;
  }, {});

  const STATUS_LABEL: Record<string, string> = {
    PENDING: "Pendentes",
    TRIAL: "Em experiência",
    ACTIVE: "Activos (a pagar)",
    SUSPENDED: "Suspensos",
    REJECTED: "Rejeitados",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-1 text-xl font-bold text-gray-900">Painel de indicadores</h1>
        <p className="text-gray-600">
          Os indicadores do brief secção 13 — actualizados em tempo real a partir da base de dados.
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Receita</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="MRR total" value={formatMzn(mrr.totalMrr)} hint={`Base: ${formatMzn(mrr.baseMrr)} + Destaque: ${formatMzn(mrr.addonMrr)}`} />
          <StatCard label="Profissionais a pagar" value={String(mrr.payingProfessionals)} />
          <StatCard
            label="Taxa de renovação"
            value={formatPercent(renewal.rate)}
            hint={renewal.eligible > 0 ? `${renewal.renewed} de ${renewal.eligible} períodos expirados` : "ainda sem períodos expirados"}
          />
          <StatCard label="Novos a pagar (7 dias)" value={String(newPayingThisWeek)} />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Profissionais</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <StatCard label="Novos (7 dias)" value={String(newProfessionalsThisWeek)} />
          {(["PENDING", "TRIAL", "ACTIVE", "SUSPENDED", "REJECTED"] as const).map((status) => (
            <StatCard key={status} label={STATUS_LABEL[status]} value={String(statusCounts[status] ?? 0)} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Pedidos de orçamento</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Recebidos (7 dias)" value={String(requestsThisWeek.length)} />
          <StatCard label="Recebidos (total)" value={String(responseStatsAllTime.totalRequests)} />
          <StatCard
            label="Taxa de resposta (7 dias)"
            value={formatPercent(responseStatsThisWeek.responseRate)}
            hint={`${responseStatsThisWeek.respondedRequests} de ${responseStatsThisWeek.totalRequests}`}
          />
          <StatCard
            label="Tempo médio de resposta"
            value={responseStatsAllTime.avgResponseHours !== null ? `${responseStatsAllTime.avgResponseHours.toFixed(1)}h` : "—"}
            hint="desde a criação do pedido até à primeira proposta"
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Avaliações</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Média da plataforma" value={ratingStats.average !== null ? ratingStats.average.toFixed(2) : "—"} hint="ponderada pelo tempo, sem referências" />
          <StatCard label="Total de avaliações" value={String(ratingStats.count)} />
          <StatCard label="Recolhidas (7 dias)" value={String(reviewsThisWeek)} />
        </div>
      </section>

      <p className="text-xs text-gray-400">
        Nota: &ldquo;Custo de aquisição de um profissional pagante&rdquo; (brief secção 13) não é calculado
        aqui — depende de despesas de marketing que não são registadas na plataforma.
      </p>
    </div>
  );
}
