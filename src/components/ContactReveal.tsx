"use client";

import { useState } from "react";
import { waLink } from "@/lib/whatsapp";

// Deliberately never receives the professional's phone as a prop — if it did,
// it would sit in the page's HTML/JS and the "só depois de um pedido" rule
// (brief section 17 Q4) would be gate in appearance only. The phone is only
// returned by the API once a lead has actually been recorded.
export function ContactReveal({
  professionalSlug,
  professionalName,
}: {
  professionalSlug: string;
  professionalName: string;
}) {
  const [state, setState] = useState<
    | { step: "form" }
    | { step: "submitting" }
    | { step: "revealed"; whatsapp: string }
    | { step: "error"; message: string }
  >({ step: "form" });

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(
    `Olá, vi o seu perfil no Kanimambo Serviços e gostava de falar sobre um trabalho.`
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ step: "submitting" });

    try {
      const res = await fetch(`/api/contact/${professionalSlug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName: name, clientPhone: phone, message }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setState({ step: "error", message: body.error ?? "Não foi possível enviar o pedido. Tente outra vez." });
        return;
      }

      const data = await res.json();
      setState({ step: "revealed", whatsapp: data.whatsapp });
    } catch {
      setState({ step: "error", message: "Sem ligação à internet. Tente outra vez." });
    }
  }

  if (state.step === "revealed") {
    return (
      <a
        href={waLink(state.whatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
        className="tap-target flex items-center justify-center gap-2 rounded-lg bg-leaf-500 px-4 py-3 font-semibold text-white hover:bg-leaf-600"
      >
        Falar no WhatsApp
      </a>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-sm text-gray-600">
        Deixe o seu contacto para falar com {professionalName}. O seu pedido fica registado —
        é assim que sabemos que a plataforma está a gerar trabalho real.
      </p>
      <input
        type="text"
        required
        placeholder="O seu nome"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      <input
        type="tel"
        required
        placeholder="O seu número (ex: 84 123 4567)"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      <textarea
        required
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      {state.step === "error" && <p className="text-sm text-red-600">{state.message}</p>}
      <button
        type="submit"
        disabled={state.step === "submitting"}
        className="tap-target w-full rounded-lg bg-brand-500 px-4 py-3 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
      >
        {state.step === "submitting" ? "A enviar..." : "Ver contacto e falar no WhatsApp"}
      </button>
    </form>
  );
}
