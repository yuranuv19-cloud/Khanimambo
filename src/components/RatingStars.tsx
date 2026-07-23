export function RatingStars({
  average,
  count,
  size = "sm",
}: {
  average: number | null;
  count: number;
  size?: "sm" | "lg";
}) {
  if (average === null || count === 0) {
    return <span className="text-sm text-gray-400">Ainda sem avaliações</span>;
  }

  const rounded = Math.round(average * 2) / 2; // nearest half star
  const textSize = size === "lg" ? "text-lg" : "text-sm";

  return (
    <span className={`inline-flex items-center gap-1 ${textSize}`}>
      <span aria-hidden className="text-brand-500">
        {"★".repeat(Math.round(rounded))}
        {"☆".repeat(5 - Math.round(rounded))}
      </span>
      <span className="font-semibold text-gray-800">{average.toFixed(1)}</span>
      <span className="text-gray-500">({count})</span>
    </span>
  );
}
