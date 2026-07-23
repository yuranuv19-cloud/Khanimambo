export const WEEKDAYS = [
  { value: "seg", label: "Segunda" },
  { value: "ter", label: "Terça" },
  { value: "qua", label: "Quarta" },
  { value: "qui", label: "Quinta" },
  { value: "sex", label: "Sexta" },
  { value: "sab", label: "Sábado" },
  { value: "dom", label: "Domingo" },
] as const;

export const LANGUAGE_LABELS: Record<string, string> = {
  PORTUGUES: "Português",
  CHANGANA: "Changana",
  RONGA: "Ronga",
  SENA: "Sena",
  MACUA: "Macua",
  NDAU: "Ndau",
  INGLES: "Inglês",
};

// Trial length per the launch decision in brief section 17 Q2.
export const TRIAL_DAYS = 60;

export const SUBSCRIPTION_PRICE_MZN = 500;

export const PLAN_PRICING: Record<string, { label: string; amountMzn: number; note?: string }> = {
  MONTHLY: { label: "Mensal", amountMzn: 500 },
  QUARTERLY: { label: "Trimestral", amountMzn: 1350, note: "10% de desconto" },
  ANNUAL: { label: "Anual", amountMzn: 4800, note: "20% de desconto" },
  FEATURED_ADDON: { label: "Destaque (mensal, adicional)", amountMzn: 500 },
  TEAM: { label: "Empresa / equipa", amountMzn: 1500, note: "a partir de" },
};
