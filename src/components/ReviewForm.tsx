"use client";

import { useState } from "react";
import { PhotoUploader } from "./PhotoUploader";

const CRITERIA: { key: string; label: string }[] = [
  { key: "qualityRating", label: "Qualidade do trabalho" },
  { key: "punctualityRating", label: "Pontualidade" },
  { key: "priceRating", label: "Preço justo" },
  { key: "communicationRating", label: "Educação e comunicação" },
  { key: "cleanlinessRating", label: "Limpeza / arrumação" },
];

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={`text-2xl ${n <= value ? "text-brand-500" : "text-gray-300"}`}
          aria-label={`${n} estrelas`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export function ReviewForm({ completedServiceId, prefillPhone }: { completedServiceId: string; prefillPhone?: string }) {
  const [clientPhone, setClientPhone] = useState(prefillPhone ?? "");
  const [overallRating, setOverallRating] = useState(0);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (overallRating === 0) {
      setError("Dê uma nota geral de 1 a 5 estrelas.");
      return;
    }
    setBusy(true);
    setError(null);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completedServiceId, clientPhone, overallRating, ...ratings, comment, photos }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setError(body.error ?? "Não foi possível enviar a avaliação.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-lg bg-leaf-500/10 p-6 text-center">
        <p className="text-lg font-semibold text-leaf-700">Obrigado pela sua avaliação!</p>
        <p className="mt-2 text-gray-700">Isto ajuda outros clientes a escolher com confiança.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">O seu número (o mesmo do pedido)</label>
        <input
          type="tel"
          required
          value={clientPhone}
          onChange={(e) => setClientPhone(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">Nota geral</span>
        <StarPicker value={overallRating} onChange={setOverallRating} />
      </div>

      {CRITERIA.map((c) => (
        <div key={c.key}>
          <span className="mb-1 block text-sm text-gray-600">{c.label}</span>
          <StarPicker value={ratings[c.key] ?? 0} onChange={(v) => setRatings((r) => ({ ...r, [c.key]: v }))} />
        </div>
      ))}

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Comentário (opcional)</label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Fotos do resultado (opcional)</label>
        <PhotoUploader photos={photos} onChange={setPhotos} />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="tap-target w-full rounded-lg bg-brand-500 px-4 py-3 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
      >
        {busy ? "A enviar..." : "Enviar avaliação"}
      </button>
    </form>
  );
}
