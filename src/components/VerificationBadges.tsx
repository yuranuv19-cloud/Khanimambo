import type { VerificationBadges as Badges } from "@/lib/ratings";

const BADGE_CONFIG: { key: keyof Badges; label: string; dot: string }[] = [
  { key: "contactoConfirmado", label: "Contacto confirmado", dot: "bg-green-500" },
  { key: "identidadeVerificada", label: "Identidade verificada", dot: "bg-blue-500" },
  { key: "profissionalVerificado", label: "Profissional verificado", dot: "bg-purple-500" },
  { key: "topAvaliado", label: "Top avaliado", dot: "bg-brand-500" },
];

export function VerificationBadges({ badges }: { badges: Badges }) {
  const active = BADGE_CONFIG.filter((b) => badges[b.key]);
  if (active.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {active.map((b) => (
        <span
          key={b.key}
          className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700"
        >
          <span className={`h-2 w-2 rounded-full ${b.dot}`} />
          {b.label}
        </span>
      ))}
    </div>
  );
}
