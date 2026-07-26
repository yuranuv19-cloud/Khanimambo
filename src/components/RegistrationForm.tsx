"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { normalizePhoneClient } from "@/lib/phone-client";

type Step = "phone" | "code" | "profile";

export function RegistrationForm({
  categories,
  cities,
}: {
  categories: { slug: string; name: string }[];
  cities: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [phoneVerifiedToken, setPhoneVerifiedToken] = useState("");
  const [fullName, setFullName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [citySlug, setCitySlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!normalizePhoneClient(phone)) {
      setError("Número inválido (ex: 84 123 4567, ou +indicativo para outros países).");
      return;
    }

    setBusy(true);
    const res = await fetch("/api/auth/otp/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    setBusy(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Não foi possível enviar o código.");
      return;
    }
    setStep("code");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);

    const res = await fetch("/api/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, code }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setError(body.error ?? "Código incorrecto.");
      return;
    }

    if (body.status === "professional") {
      router.push("/painel");
      return;
    }
    if (body.status === "client") {
      setError("Este número já está registado como cliente. Contacte o suporte para se tornar profissional.");
      return;
    }

    setPhoneVerifiedToken(body.phoneVerifiedToken);
    setStep("profile");
  }

  async function submitProfile(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);

    const res = await fetch("/api/professionals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, phoneVerifiedToken, fullName, categorySlug, citySlug, zones: [] }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setError(body.error ?? "Não foi possível criar o perfil.");
      return;
    }

    router.push(body.redirect ?? "/painel");
  }

  if (step === "phone") {
    return (
      <form onSubmit={requestCode} className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">O seu número de telemóvel</label>
        <input
          type="tel"
          required
          placeholder="84 123 4567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="tap-target w-full rounded-lg bg-leaf-500 px-4 py-3 font-semibold text-white hover:bg-leaf-600 disabled:opacity-60"
        >
          {busy ? "A enviar..." : "Receber código por SMS"}
        </button>
      </form>
    );
  }

  if (step === "code") {
    return (
      <form onSubmit={verifyCode} className="space-y-3">
        <p className="text-sm text-gray-600">Enviámos um código de 6 dígitos para {phone}.</p>
        <input
          type="text"
          required
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2 text-center text-2xl tracking-widest"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="tap-target w-full rounded-lg bg-leaf-500 px-4 py-3 font-semibold text-white hover:bg-leaf-600 disabled:opacity-60"
        >
          {busy ? "A verificar..." : "Confirmar"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={submitProfile} className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">Nome completo</label>
      <input
        type="text"
        required
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
      />

      <label className="block text-sm font-medium text-gray-700">Categoria principal</label>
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

      <label className="block text-sm font-medium text-gray-700">Cidade</label>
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

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="tap-target w-full rounded-lg bg-leaf-500 px-4 py-3 font-semibold text-white hover:bg-leaf-600 disabled:opacity-60"
      >
        {busy ? "A criar..." : "Criar o meu perfil"}
      </button>
      <p className="text-xs text-gray-500">
        Depois de criar o perfil, complete fotos, preços e envie o BI para verificação em
        &ldquo;O meu painel&rdquo;. O perfil só fica visível a clientes depois de aprovado pela equipa.
      </p>
    </form>
  );
}
