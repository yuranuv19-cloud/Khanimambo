"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PhotoUploader } from "./PhotoUploader";
import { PLAN_PRICING } from "@/lib/constants";

const PAYMENT_METHODS: { value: string; label: string }[] = [
  { value: "MPESA", label: "M-Pesa" },
  { value: "EMOLA", label: "e-Mola" },
  { value: "MKESH", label: "mKesh" },
  { value: "BANK_TRANSFER", label: "Transferência bancária" },
  { value: "CASH_DEPOSIT", label: "Depósito em numerário" },
  { value: "CARD", label: "Cartão" },
];

export function SubscriptionForm() {
  const router = useRouter();
  const [plan, setPlan] = useState("MONTHLY");
  const [paymentMethod, setPaymentMethod] = useState("MPESA");
  const [proof, setProof] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);

    const res = await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan, paymentMethod, proofUrl: proof[0] }),
    });
    setBusy(false);

    if (!res.ok) {
      setMessage({ type: "error", text: "Não foi possível enviar. Tente outra vez." });
      return;
    }
    setMessage({ type: "ok", text: "Recebido! A nossa equipa confirma o pagamento em breve." });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-gray-200 p-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Plano</label>
        <select
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        >
          {Object.entries(PLAN_PRICING).map(([key, p]) => (
            <option key={key} value={key}>
              {p.label} — {p.amountMzn} MZN{p.note ? ` (${p.note})` : ""}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Método de pagamento</label>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="tap-target w-full rounded-lg border border-gray-300 px-3 py-2"
        >
          {PAYMENT_METHODS.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Comprovativo (captura de ecrã do M-Pesa/e-Mola)
        </label>
        <PhotoUploader photos={proof} onChange={(p) => setProof(p.slice(-1))} maxPhotos={1} />
      </div>

      {message && (
        <p className={message.type === "ok" ? "text-sm text-leaf-700" : "text-sm text-red-600"}>{message.text}</p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="tap-target w-full rounded-lg bg-brand-500 px-4 py-3 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
      >
        {busy ? "A enviar..." : "Enviar comprovativo"}
      </button>
    </form>
  );
}
