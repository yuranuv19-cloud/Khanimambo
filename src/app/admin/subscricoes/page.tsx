import Image from "next/image";
import { db } from "@/lib/db";
import { AdminActionButton } from "@/components/AdminActionButton";
import { PLAN_PRICING } from "@/lib/constants";

export default async function AdminSubscricoesPage() {
  const subscriptions = await db.subscription.findMany({
    where: { status: "PENDING_CONFIRMATION" },
    orderBy: { createdAt: "asc" },
    include: { professional: true },
  });

  return (
    <div>
      <h1 className="mb-1 text-xl font-bold text-gray-900">Pagamentos por confirmar</h1>
      <p className="mb-4 text-sm text-gray-500">
        Confira o comprovativo contra o extracto M-Pesa/e-Mola antes de confirmar.
      </p>
      <div className="space-y-3">
        {subscriptions.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              {s.proofUrl && (
                <a href={s.proofUrl} target="_blank" rel="noopener noreferrer" className="relative h-16 w-16 shrink-0 overflow-hidden rounded border border-gray-200">
                  <Image src={s.proofUrl} alt="Comprovativo" fill sizes="64px" className="object-cover" />
                </a>
              )}
              <div>
                <p className="font-medium text-gray-900">{s.professional.fullName}</p>
                <p className="text-sm text-gray-600">
                  {PLAN_PRICING[s.plan]?.label ?? s.plan} — {s.amountMzn} MZN via {s.paymentMethod}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <AdminActionButton url={`/api/admin/subscriptions/${s.id}`} action="confirm" label="Confirmar" />
              <AdminActionButton url={`/api/admin/subscriptions/${s.id}`} action="reject" label="Rejeitar" tone="danger" />
            </div>
          </div>
        ))}
        {subscriptions.length === 0 && <p className="text-gray-500">Sem pagamentos pendentes.</p>}
      </div>
    </div>
  );
}
