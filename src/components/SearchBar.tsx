"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SearchBar({
  categories,
  cities,
}: {
  categories: { slug: string; name: string }[];
  cities: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!category) return;
    router.push(city ? `/servicos/${category}/${city}` : `/servicos/${category}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-xl bg-white p-3 shadow-sm sm:flex-row sm:items-center"
    >
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        required
        className="tap-target flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-800"
      >
        <option value="">Que serviço precisa?</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        value={city}
        onChange={(e) => setCity(e.target.value)}
        className="tap-target flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-800"
      >
        <option value="">Toda a zona</option>
        {cities.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <button
        type="submit"
        className="tap-target rounded-lg bg-brand-500 px-5 py-2 font-semibold text-white hover:bg-brand-600"
      >
        Procurar
      </button>
    </form>
  );
}
