"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PhotoUploader } from "./PhotoUploader";

type PortfolioItem = {
  id: string;
  title: string;
  photos: string[];
  zone: string | null;
  monthYear: string | null;
};

export function PortfolioManager({ initialItems }: { initialItems: PortfolioItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [title, setTitle] = useState("");
  const [zone, setZone] = useState("");
  const [monthYear, setMonthYear] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (photos.length === 0) {
      setError("Adicione pelo menos uma foto.");
      return;
    }
    setBusy(true);
    setError(null);

    const res = await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, zone: zone || undefined, monthYear: monthYear || undefined, photos }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setError(body.error ?? "Não foi possível guardar.");
      return;
    }

    setItems((prev) => [body.item, ...prev]);
    setTitle("");
    setZone("");
    setMonthYear("");
    setPhotos([]);
    router.refresh();
  }

  async function handleDelete(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      <form onSubmit={handleAdd} className="mb-8 space-y-3 rounded-lg border border-gray-200 p-4">
        <p className="font-medium text-gray-900">Adicionar trabalho</p>
        <input
          type="text"
          required
          placeholder="Título (ex: Instalação eléctrica completa)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Zona"
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <input
            type="text"
            placeholder="Mês/Ano (ex: 2026-03)"
            value={monthYear}
            onChange={(e) => setMonthYear(e.target.value)}
            className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
        <PhotoUploader photos={photos} onChange={setPhotos} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="tap-target rounded-lg bg-brand-500 px-4 py-2 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {busy ? "A guardar..." : "Adicionar"}
        </button>
      </form>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-lg border border-gray-200">
            {item.photos[0] && (
              <div className="relative aspect-square bg-gray-100">
                <Image src={item.photos[0]} alt={item.title} fill sizes="200px" className="object-cover" />
              </div>
            )}
            <div className="p-2">
              <p className="truncate text-sm font-medium text-gray-800">{item.title}</p>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="mt-1 text-xs text-red-600 underline"
              >
                Remover
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
