"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PhotoUploader } from "./PhotoUploader";

export function OrcamentoForm({
  categories,
  cities,
  initialCategory,
  initialCity,
}: {
  categories: { slug: string; name: string }[];
  cities: { slug: string; name: string }[];
  initialCategory?: string;
  initialCity?: string;
}) {
  const router = useRouter();
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [categorySlug, setCategorySlug] = useState(initialCategory ?? "");
  const [citySlug, setCitySlug] = useState(initialCity ?? "");
  const [zone, setZone] = useState("");
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState<"NORMAL" | "URGENTE">("NORMAL");
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);

    const res = await fetch("/api/orcamento", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientName, clientPhone, categorySlug, citySlug, zone, description, urgency, photos }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setError(body.error ?? "Não foi possível enviar o pedido.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-lg bg-leaf-500/10 p-6 text-center">
        <p className="text-lg font-semibold text-leaf-700">Pedido enviado!</p>
        <p className="mt-2 text-gray-700">
          Vamos avisar os profissionais desta categoria na sua zona. Vai receber respostas
          directamente no seu número.
        </p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mt-4 rounded-lg bg-brand-500 px-4 py-2 font-semibold text-white"
        >
          Voltar ao início
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">O seu nome</label>
        <input
          type="text"
          required
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">O seu número</label>
        <input
          type="tel"
          required
          placeholder="84 123 4567"
          value={clientPhone}
          onChange={(e) => setClientPhone(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Serviço</label>
          <select
            required
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="">Escolha...</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Cidade</label>
          <select
            required
            value={citySlug}
            onChange={(e) => setCitySlug(e.target.value)}
            className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="">Escolha...</option>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Bairro/zona (opcional)</label>
        <input
          type="text"
          value={zone}
          onChange={(e) => setZone(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Descreva o problema</label>
        <textarea
          required
          rows={4}
          minLength={10}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Fotos (opcional)</label>
        <PhotoUploader photos={photos} onChange={setPhotos} />
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">Urgência</span>
        <div className="flex gap-3">
          {(["NORMAL", "URGENTE"] as const).map((u) => (
            <label key={u} className="flex items-center gap-1.5 text-sm">
              <input type="radio" checked={urgency === u} onChange={() => setUrgency(u)} />
              {u === "NORMAL" ? "Normal" : "Urgente"}
            </label>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="tap-target w-full rounded-lg bg-brand-500 px-4 py-3 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
      >
        {busy ? "A enviar..." : "Pedir orçamento"}
      </button>
    </form>
  );
}
