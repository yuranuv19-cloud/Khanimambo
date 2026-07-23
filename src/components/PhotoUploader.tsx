"use client";

import { useState } from "react";
import Image from "next/image";

export function PhotoUploader({
  photos,
  onChange,
  maxPhotos = 6,
}: {
  photos: string[];
  onChange: (photos: string[]) => void;
  maxPhotos?: number;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);

    const remaining = maxPhotos - photos.length;
    const toUpload = Array.from(files).slice(0, Math.max(0, remaining));

    const uploaded: string[] = [];
    for (const file of toUpload) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const body = await res.json();
        if (!res.ok) {
          setError(body.error ?? "Falha ao enviar imagem.");
          continue;
        }
        uploaded.push(body.url);
      } catch {
        setError("Sem ligação à internet.");
      }
    }

    onChange([...photos, ...uploaded]);
    setUploading(false);
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {photos.map((url) => (
          <div key={url} className="relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200">
            <Image src={url} alt="" fill sizes="80px" className="object-cover" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((p) => p !== url))}
              className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center bg-black/60 text-xs text-white"
              aria-label="Remover foto"
            >
              ×
            </button>
          </div>
        ))}
        {photos.length < maxPhotos && (
          <label className="tap-target flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-xs text-gray-500 hover:border-brand-400">
            {uploading ? "A enviar..." : "+ Foto"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
