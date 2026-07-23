"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { waLink } from "@/lib/whatsapp";

export function MarkCompleteButton({ requestId, clientPhone }: { requestId: string; clientPhone: string }) {
  const router = useRouter();
  const [reviewUrl, setReviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    const res = await fetch(`/api/pedidos/${requestId}/concluir`, { method: "POST" });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      setReviewUrl(body.reviewUrl);
      router.refresh();
    }
  }

  if (reviewUrl) {
    const fullUrl = typeof window !== "undefined" ? `${window.location.origin}${reviewUrl}` : reviewUrl;
    return (
      <a
        href={waLink(clientPhone, `Olá! O seu serviço foi concluído. Pode avaliar aqui: ${fullUrl}`)}
        target="_blank"
        rel="noopener noreferrer"
        className="tap-target inline-block rounded-lg bg-leaf-500 px-3 py-1.5 text-sm font-semibold text-white"
      >
        Enviar link de avaliação
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className="tap-target rounded-lg border border-leaf-500 px-3 py-1.5 text-sm font-semibold text-leaf-700 disabled:opacity-60"
    >
      {busy ? "..." : "Marcar como concluído"}
    </button>
  );
}
