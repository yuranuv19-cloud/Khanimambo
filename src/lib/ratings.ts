// Rating + badge computation — kept as pure functions (no DB calls) so they're
// cheap to unit test and can't drift into different logic on different pages.

export type ReviewForRating = {
  overallRating: number;
  createdAt: Date;
  isReference: boolean;
  status: "PUBLISHED" | "FLAGGED" | "REMOVED";
};

// Section 8.1: "Média ponderada pelo tempo: avaliações recentes pesam mais."
// Half-life of 180 days — a review from 6 months ago counts half as much as one from today.
// isReference reviews (imported past clients) are excluded from the real average entirely;
// they're shown separately in the UI, clearly marked as unverified (section 8.2).
const HALF_LIFE_DAYS = 180;

export function computeWeightedAverage(reviews: ReviewForRating[], now: Date = new Date()) {
  const eligible = reviews.filter((r) => r.status === "PUBLISHED" && !r.isReference);
  if (eligible.length === 0) return { average: null as number | null, count: 0 };

  let weightedSum = 0;
  let weightTotal = 0;

  for (const review of eligible) {
    const ageDays = Math.max(0, (now.getTime() - review.createdAt.getTime()) / 86_400_000);
    const weight = Math.pow(0.5, ageDays / HALF_LIFE_DAYS);
    weightedSum += review.overallRating * weight;
    weightTotal += weight;
  }

  return { average: weightedSum / weightTotal, count: eligible.length };
}

export type SubscriptionForFeatured = {
  plan: string;
  status: string;
  periodEnd: Date | null;
};

// Section 9.2: "Destaque +500 MZN/mês — Aparece no topo da categoria e da cidade."
// A confirmed FEATURED_ADDON subscription boosts ranking only while its paid
// period is still active — checked live from periodEnd rather than a stored
// boolean, so it can't stay "featured" after the add-on lapses without a cron job.
export function isFeatured(subscriptions: SubscriptionForFeatured[], now: Date = new Date()): boolean {
  return subscriptions.some(
    (s) => s.plan === "FEATURED_ADDON" && s.status === "CONFIRMED" && s.periodEnd !== null && s.periodEnd > now
  );
}

export type VerificationBadges = {
  contactoConfirmado: boolean;
  identidadeVerificada: boolean;
  profissionalVerificado: boolean;
  topAvaliado: boolean;
};

export function computeBadges(professional: {
  phoneVerifiedAt: Date | null;
  identityVerifiedAt: Date | null;
  fullyVerifiedAt: Date | null;
}, ratingAverage: number | null, ratingCount: number): VerificationBadges {
  return {
    contactoConfirmado: Boolean(professional.phoneVerifiedAt),
    identidadeVerificada: Boolean(professional.identityVerifiedAt),
    profissionalVerificado: Boolean(professional.fullyVerifiedAt),
    // Section 6.2: média >= 4.5 com pelo menos 10 avaliações.
    topAvaliado: (ratingAverage ?? 0) >= 4.5 && ratingCount >= 10,
  };
}
