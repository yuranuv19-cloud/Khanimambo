"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PhotoUploader } from "./PhotoUploader";
import { WEEKDAYS, LANGUAGE_LABELS } from "@/lib/constants";

type Professional = {
  businessName: string | null;
  photoUrl: string | null;
  bio: string | null;
  yearsExperience: number | null;
  languages: string[];
  zones: string[];
  travelRadiusKm: number | null;
  availableDays: string[];
  doesUrgentWork: boolean;
  hasOwnTransport: boolean;
  hasOwnTools: boolean;
  worksAlone: boolean;
  teamSize: number | null;
  visitFeeMzn: number | null;
  hourlyRateMzn: number | null;
  dailyRateMzn: number | null;
  freeQuote: boolean;
  biNumber: string | null;
  nuit: string | null;
};

export function ProfileEditForm({ initial }: { initial: Professional }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [photos, setPhotos] = useState<string[]>(initial.photoUrl ? [initial.photoUrl] : []);
  const [zonesText, setZonesText] = useState(initial.zones.join(", "));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function update<K extends keyof Professional>(key: K, value: Professional[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleArrayValue(key: "languages" | "availableDays", value: string) {
    setForm((f) => {
      const arr = f[key] as string[];
      return { ...f, [key]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value] };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);

    const res = await fetch("/api/professionals/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        photoUrl: photos[0] ?? null,
        zones: zonesText.split(",").map((z) => z.trim()).filter(Boolean),
      }),
    });
    setBusy(false);

    if (!res.ok) {
      setMessage({ type: "error", text: "Não foi possível guardar. Tente outra vez." });
      return;
    }
    setMessage({ type: "ok", text: "Perfil actualizado." });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section>
        <label className="mb-1 block text-sm font-medium text-gray-700">Foto de perfil</label>
        <PhotoUploader photos={photos} onChange={(p) => setPhotos(p.slice(-1))} maxPhotos={1} />
        <p className="mt-1 text-xs text-gray-500">Perfis sem foto recebem muito menos contactos.</p>
      </section>

      <section>
        <label className="mb-1 block text-sm font-medium text-gray-700">Nome do negócio (opcional)</label>
        <input
          type="text"
          value={form.businessName ?? ""}
          onChange={(e) => update("businessName", e.target.value || null)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </section>

      <section>
        <label className="mb-1 block text-sm font-medium text-gray-700">Sobre mim (máx. 500 caracteres)</label>
        <textarea
          rows={4}
          maxLength={500}
          value={form.bio ?? ""}
          onChange={(e) => update("bio", e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Anos de experiência</label>
          <input
            type="number"
            min={0}
            value={form.yearsExperience ?? ""}
            onChange={(e) => update("yearsExperience", e.target.value ? Number(e.target.value) : null)}
            className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Raio de deslocação (km)</label>
          <input
            type="number"
            min={0}
            value={form.travelRadiusKm ?? ""}
            onChange={(e) => update("travelRadiusKm", e.target.value ? Number(e.target.value) : null)}
            className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
      </section>

      <section>
        <span className="mb-1 block text-sm font-medium text-gray-700">Bairros/zonas onde trabalha</span>
        <input
          type="text"
          placeholder="ex: Sommerschield, Polana, Malhangalene"
          value={zonesText}
          onChange={(e) => setZonesText(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </section>

      <section>
        <span className="mb-1 block text-sm font-medium text-gray-700">Idiomas</span>
        <div className="flex flex-wrap gap-3">
          {Object.entries(LANGUAGE_LABELS).map(([value, label]) => (
            <label key={value} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={form.languages.includes(value)}
                onChange={() => toggleArrayValue("languages", value)}
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      <section>
        <span className="mb-1 block text-sm font-medium text-gray-700">Dias disponíveis</span>
        <div className="flex flex-wrap gap-3">
          {WEEKDAYS.map((d) => (
            <label key={d.value} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={form.availableDays.includes(d.value)}
                onChange={() => toggleArrayValue("availableDays", d.value)}
              />
              {d.label}
            </label>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 text-sm">
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={form.doesUrgentWork} onChange={(e) => update("doesUrgentWork", e.target.checked)} />
          Faz urgências fora de horas
        </label>
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={form.hasOwnTransport} onChange={(e) => update("hasOwnTransport", e.target.checked)} />
          Tem transporte próprio
        </label>
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={form.hasOwnTools} onChange={(e) => update("hasOwnTools", e.target.checked)} />
          Tem ferramenta própria
        </label>
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={form.freeQuote} onChange={(e) => update("freeQuote", e.target.checked)} />
          Orçamento gratuito
        </label>
      </section>

      <section className="grid grid-cols-3 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Visita (MZN)</label>
          <input
            type="number"
            min={0}
            value={form.visitFeeMzn ?? ""}
            onChange={(e) => update("visitFeeMzn", e.target.value ? Number(e.target.value) : null)}
            className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Por hora (MZN)</label>
          <input
            type="number"
            min={0}
            value={form.hourlyRateMzn ?? ""}
            onChange={(e) => update("hourlyRateMzn", e.target.value ? Number(e.target.value) : null)}
            className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Por dia (MZN)</label>
          <input
            type="number"
            min={0}
            value={form.dailyRateMzn ?? ""}
            onChange={(e) => update("dailyRateMzn", e.target.value ? Number(e.target.value) : null)}
            className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
      </section>

      <section className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <p className="mb-3 text-sm font-medium text-amber-800">
          Verificação (privado — nunca aparece no seu perfil público)
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Número do BI</label>
            <input
              type="text"
              value={form.biNumber ?? ""}
              onChange={(e) => update("biNumber", e.target.value || null)}
              className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">NUIT</label>
            <input
              type="text"
              value={form.nuit ?? ""}
              onChange={(e) => update("nuit", e.target.value || null)}
              className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>
        </div>
      </section>

      {message && (
        <p className={message.type === "ok" ? "text-sm text-leaf-700" : "text-sm text-red-600"}>{message.text}</p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="tap-target w-full rounded-lg bg-brand-500 px-4 py-3 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
      >
        {busy ? "A guardar..." : "Guardar perfil"}
      </button>
    </form>
  );
}
