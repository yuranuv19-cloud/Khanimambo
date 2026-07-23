import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { SubscriptionForm } from "@/components/SubscriptionForm";
import { PLAN_PRICING } from "@/lib/constants";

const STATUS_LABEL: Record<string, string> = {
  PENDING_CONFIRMATION: "Aguardando confirmação da equipa",
  CONFIRMED: "Confirmado",
  EXPIRED: "Expirado",
  REJECTED: "Rejeitado — comprovativo não confirmado",
};

export default async function PainelSubscricaoPage() {
  const session = await getSession();
  const subscriptions = await db.subscription.findMany({
    where: { professionalId: session!.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-1 text-xl font-bold text-gray-900">Subscrição</h1>
        <p className="text-gray-600">
          Pagamento confirmado manualmente pela nossa equipa enquanto o volume for baixo
          (M-Pesa e e-Mola ainda não têm confirmação automática).
        </p>
      </div>

      <SubscriptionForm />

      <div>
        <h2 className="mb-3 text-lg font-semibold text-gray-900">Histórico</h2>
        {subscriptions.length === 0 ? (
          <p className="text-gray-500">Sem pagamentos registados.</p>
        ) : (
          <ul className="space-y-2">
            {subscriptions.map((s) => (
              <li key={s.id} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 text-sm">
                <span>
                  {PLAN_PRICING[s.plan]?.label ?? s.plan} — {s.amountMzn} MZN
                </span>
                <span className="font-medium text-gray-600">{STATUS_LABEL[s.status]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
