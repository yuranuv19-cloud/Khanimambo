// Pure calculations for the admin KPI dashboard — encodes the exact indicators
// the product brief calls out in section 13 ("Indicadores a acompanhar").
// DB fetching stays in the page component; these take already-fetched rows so
// the math is easy to reason about (and test) independently of Prisma.

const PLAN_MONTHS: Record<string, number> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  ANNUAL: 12,
  FEATURED_ADDON: 1,
  TEAM: 1,
};

export type SubscriptionForMrr = {
  professionalId: string;
  plan: string;
  amountMzn: number;
  status: string;
  periodEnd: Date | null;
};

// MRR normalizes every plan to its monthly-equivalent value — amountMzn is
// stored as the TOTAL for the period (e.g. QUARTERLY's 1350 covers 3 months),
// not already-monthly (see PLAN_PRICING in lib/constants.ts). Only currently
// active (CONFIRMED, not yet expired) subscriptions count. Destaque is broken
// out separately since it's an add-on on top of a base plan, not a plan itself
// (brief section 9.2).
export function computeMrr(subscriptions: SubscriptionForMrr[], now: Date = new Date()) {
  const active = subscriptions.filter((s) => s.status === "CONFIRMED" && s.periodEnd !== null && s.periodEnd > now);
  const base = active.filter((s) => s.plan !== "FEATURED_ADDON");
  const addon = active.filter((s) => s.plan === "FEATURED_ADDON");

  const monthlySum = (list: SubscriptionForMrr[]) =>
    list.reduce((total, s) => total + s.amountMzn / (PLAN_MONTHS[s.plan] ?? 1), 0);

  return {
    baseMrr: Math.round(monthlySum(base)),
    addonMrr: Math.round(monthlySum(addon)),
    totalMrr: Math.round(monthlySum(base) + monthlySum(addon)),
    payingProfessionals: new Set(base.map((s) => s.professionalId)).size,
  };
}

export type SubscriptionForRenewal = {
  professionalId: string;
  plan: string;
  status: string;
  periodStart: Date | null;
  periodEnd: Date | null;
};

// The single most important indicator per the brief ("Taxa de renovação ← o
// indicador mais importante de todos"). A period counts as "eligible" once it
// has ended (renewal was possible); it counts as "renewed" if the same
// professional's next base-plan period starts within a 14-day grace window.
// Destaque is excluded — it's an add-on, not the subscription being renewed.
// Returns rate: null (not eligible.length: 0) when nothing has expired yet
// rather than showing a misleading 0%.
export function computeRenewalRate(subscriptions: SubscriptionForRenewal[], now: Date = new Date()) {
  const GRACE_MS = 14 * 86_400_000;
  const base = subscriptions
    .filter((s) => s.plan !== "FEATURED_ADDON" && s.status === "CONFIRMED" && s.periodStart && s.periodEnd)
    .sort((a, b) => a.periodStart!.getTime() - b.periodStart!.getTime());

  const byProfessional = new Map<string, SubscriptionForRenewal[]>();
  for (const s of base) {
    const list = byProfessional.get(s.professionalId) ?? [];
    list.push(s);
    byProfessional.set(s.professionalId, list);
  }

  let eligible = 0;
  let renewed = 0;

  for (const periods of byProfessional.values()) {
    for (let i = 0; i < periods.length; i++) {
      const period = periods[i];
      if (period.periodEnd! >= now) continue;
      eligible++;
      const next = periods[i + 1];
      if (next && next.periodStart!.getTime() <= period.periodEnd!.getTime() + GRACE_MS) {
        renewed++;
      }
    }
  }

  return { eligible, renewed, rate: eligible > 0 ? renewed / eligible : null };
}

export type RequestForResponseStats = {
  createdAt: Date;
  responses: { createdAt: Date }[];
};

// Section 13 weekly indicators: "% de pedidos com pelo menos uma resposta" and
// "Tempo médio de resposta".
export function computeResponseStats(requests: RequestForResponseStats[]) {
  const withResponse = requests.filter((r) => r.responses.length > 0);

  const responseHours = withResponse.map((r) => {
    const firstResponseAt = r.responses.reduce(
      (earliest, resp) => (resp.createdAt < earliest ? resp.createdAt : earliest),
      r.responses[0].createdAt
    );
    return (firstResponseAt.getTime() - r.createdAt.getTime()) / 3_600_000;
  });

  return {
    totalRequests: requests.length,
    respondedRequests: withResponse.length,
    responseRate: requests.length > 0 ? withResponse.length / requests.length : null,
    avgResponseHours:
      responseHours.length > 0 ? responseHours.reduce((a, b) => a + b, 0) / responseHours.length : null,
  };
}
