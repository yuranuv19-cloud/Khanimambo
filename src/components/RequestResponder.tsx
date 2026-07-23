"use client";

import { useState } from "react";
import { waLink } from "@/lib/whatsapp";

export function RequestResponder({ requestId }: { requestId: string }) {
  const [state, setState] = useState<
    { step: "idle" } | { step: "sent"; clientPhone: string; clientName: string | null }
  >({ step: "idle" });
  const [message, setMessage] = useState("");
  const [priceQuote, setPriceQuote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRespond(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const res = await fetch(`/api/pedidos/${requestId}/responder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, priceQuote: priceQuote ? Number(priceQuote) : undefined }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setError(body.error ?? "Não foi possível responder.");
      return;
    }
    setState({ step: "sent", clientPhone: body.clientPhone, clientName: body.clientName });
  }

  if (state.step === "sent") {
    return (
      <a
        href={waLink(state.clientPhone, message || "Olá, vi o seu pedido no Kanimambo Serviços.")}
        target="_blank"
        rel="noopener noreferrer"
        className="tap-target inline-block rounded-lg bg-leaf-500 px-4 py-2 text-sm font-semibold text-white"
      >
        Falar com {state.clientName ?? "o cliente"} no WhatsApp
      </a>
    );
  }

  return (
    <form onSubmit={handleRespond} className="mt-2 flex flex-wrap items-center gap-2">
      <input
        type="text"
        placeholder="Mensagem (opcional)"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="tap-target flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
      />
      <input
        type="number"
        placeholder="Preço (MZN)"
        value={priceQuote}
        onChange={(e) => setPriceQuote(e.target.value)}
        className="tap-target w-28 rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
      />
      <button
        type="submit"
        disabled={busy}
        className="tap-target rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {busy ? "..." : "Responder"}
      </button>
      {error && <p className="w-full text-xs text-red-600">{error}</p>}
    </form>
  );
}
