import Link from "next/link";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { computeWeightedAverage } from "@/lib/ratings";
import { TRIAL_DAYS } from "@/lib/constants";

const STATUS_LABEL: Record<string, { label: string; tone: string }> = {
  PENDING: { label: "Aguardando aprovação da equipa", tone: "bg-amber-100 text-amber-800" },
  TRIAL: { label: "Período experimental", tone: "bg-blue-100 text-blue-800" },
  ACTIVE: { label: "Activo", tone: "bg-leaf-100 text-leaf-700" },
  SUSPENDED: { label: "Suspenso", tone: "bg-red-100 text-red-700" },
  REJECTED: { label: "Rejeitado", tone: "bg-red-100 text-red-700" },
};

export default async function PainelResumoPage() {
  const session = await getSession();
  const professional = await db.professional.findUniqueOrThrow({
    where: { id: session!.id },
    include: { reviews: true, portfolioItems: true },
  });

  const [directContacts, broadcastResponses] = await Promise.all([
    db.serviceRequest.count({ where: { directProfessionalId: professional.id } }),
    db.serviceRequestResponse.count({ where: { professionalId: professional.id } }),
  ]);
  const totalContacts = directContacts; // broadcastResponses counts requests THIS pro responded to, not received — see note below

  const { average, count } = computeWeightedAverage(professional.reviews);
  const statusInfo = STATUS_LABEL[professional.status];

  const trialDaysLeft = professional.trialEndsAt
    ? Math.max(0, Math.ceil((professional.trialEndsAt.getTime() - Date.now()) / 86_400_000))
    : null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Olá, {professional.fullName.split(" ")[0]}</h1>

      <span className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${statusInfo.tone}`}>
        {statusInfo.label}
      </span>

      {professional.status === "PENDING" && (
        <p className="mt-3 text-gray-600">
          A nossa equipa está a rever o seu perfil e o seu BI. Isto costuma demorar até 48 horas.
          Enquanto espera, complete o seu perfil e adicione fotos de trabalhos —
          perfis completos são aprovados mais depressa.
        </p>
      )}

      {professional.status === "TRIAL" && (
        <p className="mt-3 text-gray-600">
          Está no período experimental gratuito de {TRIAL_DAYS} dias
          {trialDaysLeft !== null && ` — restam ${trialDaysLeft} dias`}. O seu perfil já está
          visível a clientes.{" "}
          <Link href="/painel/subscricao" className="font-medium text-brand-600 underline">
            Ver planos de pagamento →
          </Link>
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-2xl font-bold text-gray-900">{totalContacts}</p>
          <p className="text-sm text-gray-500">Contactos recebidos</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-2xl font-bold text-gray-900">{average ? average.toFixed(1) : "—"}</p>
          <p className="text-sm text-gray-500">Avaliação média ({count})</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-2xl font-bold text-gray-900">{professional.portfolioItems?.length ?? 0}</p>
          <p className="text-sm text-gray-500">Trabalhos no portefólio</p>
        </div>
      </div>

      <p className="mt-6 text-xs text-gray-400">
        Nota de implementação: &ldquo;contactos recebidos&rdquo; conta apenas pedidos directos ao
        seu perfil por agora — a distribuição automática de pedidos de orçamento por zona
        (secção 7.2) fica para a Fase 2, quando o volume justificar a automação.
      </p>
    </div>
  );
}
