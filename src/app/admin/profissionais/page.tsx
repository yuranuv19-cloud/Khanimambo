import { db } from "@/lib/db";
import { AdminActionButton } from "@/components/AdminActionButton";

export default async function AdminProfissionaisPage() {
  const professionals = await db.professional.findMany({
    where: { status: { in: ["PENDING", "TRIAL", "ACTIVE"] } },
    orderBy: { createdAt: "desc" },
    include: { city: true, categories: { include: { category: true } } },
    take: 100,
  });

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-gray-900">Profissionais</h1>
      <div className="space-y-3">
        {professionals.map((p) => (
          <div key={p.id} className="rounded-lg border border-gray-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-gray-900">
                  {p.fullName} <span className="text-sm text-gray-500">— {p.phone}</span>
                </p>
                <p className="text-sm text-gray-500">
                  {p.city.name} · {p.categories.map((c) => c.category.name).join(", ")} · {p.status}
                </p>
                <p className="text-xs text-gray-400">
                  BI: {p.biNumber ?? "não enviado"} · NUIT: {p.nuit ?? "não enviado"}
                </p>
              </div>
              <div className="flex gap-2">
                {p.status === "PENDING" && (
                  <>
                    <AdminActionButton url={`/api/admin/professionals/${p.id}`} action="approve" label="Aprovar" />
                    <AdminActionButton url={`/api/admin/professionals/${p.id}`} action="reject" label="Rejeitar" tone="danger" />
                  </>
                )}
                {!p.identityVerifiedAt && (
                  <AdminActionButton
                    url={`/api/admin/professionals/${p.id}`}
                    action="identity_verify"
                    label="Verificar identidade"
                  />
                )}
                {p.identityVerifiedAt && !p.fullyVerifiedAt && (
                  <AdminActionButton
                    url={`/api/admin/professionals/${p.id}`}
                    action="full_verify"
                    label="Verificação completa"
                  />
                )}
              </div>
            </div>
          </div>
        ))}
        {professionals.length === 0 && <p className="text-gray-500">Sem profissionais registados.</p>}
      </div>
    </div>
  );
}
