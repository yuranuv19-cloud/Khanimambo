"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ReviewResponder({ reviewId }: { reviewId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const res = await fetch(`/api/reviews/${reviewId}/responder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    setBusy(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Não foi possível enviar.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-2">
      <textarea
        required
        rows={2}
        placeholder="Responda a esta avaliação (uma vez só)..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="tap-target self-start rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {busy ? "A enviar..." : "Responder"}
      </button>
    </form>
  );
}
