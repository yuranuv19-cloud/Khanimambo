"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminActionButton({
  url,
  action,
  label,
  tone = "primary",
}: {
  url: string;
  action: string;
  label: string;
  tone?: "primary" | "danger";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setBusy(false);
    router.refresh();
  }

  const toneClass = tone === "danger" ? "bg-red-600 hover:bg-red-700" : "bg-brand-500 hover:bg-brand-600";

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className={`tap-target rounded-lg px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60 ${toneClass}`}
    >
      {busy ? "..." : label}
    </button>
  );
}
