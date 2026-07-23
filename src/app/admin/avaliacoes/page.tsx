import { db } from "@/lib/db";
import { AdminActionButton } from "@/components/AdminActionButton";

export default async function AdminAvaliacoesPage() {
  const reviews = await db.review.findMany({
    where: { status: { in: ["FLAGGED", "REMOVED"] } },
    orderBy: { createdAt: "desc" },
    include: { professional: true },
  });

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-gray-900">Moderação de avaliações</h1>
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="rounded-lg border border-gray-200 p-4">
            <p className="font-medium text-gray-900">{r.professional.fullName}</p>
            <p className="text-sm text-gray-700">{r.comment}</p>
            <p className="mt-1 text-xs text-gray-400">Estado: {r.status}</p>
            <div className="mt-2 flex gap-2">
              {r.status === "FLAGGED" && (
                <AdminActionButton url={`/api/admin/reviews/${r.id}`} action="remove" label="Remover" tone="danger" />
              )}
              {r.status === "REMOVED" && (
                <AdminActionButton url={`/api/admin/reviews/${r.id}`} action="restore" label="Restaurar" />
              )}
            </div>
          </div>
        ))}
        {reviews.length === 0 && <p className="text-gray-500">Sem avaliações denunciadas.</p>}
      </div>
    </div>
  );
}
