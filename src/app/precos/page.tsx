import type { Metadata } from "next";
import Link from "next/link";
import { PLAN_PRICING, TRIAL_DAYS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Preços",
  description: "Preços do Kanimambo Serviços para profissionais.",
};

export default function PrecosPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Deixe de esperar que o telefone toque.</h1>
      <p className="mb-8 text-gray-600">
        Por apenas <strong>500 MZN por mês</strong>, o seu perfil fica visível para milhares de
        clientes que procuram exactamente o que você faz. Nós fazemos o marketing. Você faz o trabalho.
      </p>

      <div className="mb-8 rounded-xl border-2 border-brand-500 bg-brand-50 p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Plano base</p>
        <p className="mt-1 text-3xl font-bold text-gray-900">500 MZN<span className="text-base font-normal text-gray-500">/mês</span></p>
        <ul className="mt-4 space-y-2 text-gray-700">
          <li>✓ Perfil com fotos dos seus trabalhos</li>
          <li>✓ Pedidos de clientes da sua zona</li>
          <li>✓ Avaliações que constroem a sua reputação</li>
          <li>✓ {TRIAL_DAYS} dias grátis para experimentar</li>
        </ul>
        <Link
          href="/registar-profissional"
          className="mt-6 inline-block rounded-lg bg-brand-500 px-5 py-3 font-semibold text-white hover:bg-brand-600"
        >
          Criar o meu perfil
        </Link>
      </div>

      <h2 className="mb-3 text-lg font-semibold text-gray-900">Outras opções</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {Object.entries(PLAN_PRICING)
          .filter(([key]) => key !== "MONTHLY")
          .map(([key, plan]) => (
            <div key={key} className="rounded-lg border border-gray-200 p-4">
              <p className="font-semibold text-gray-900">{plan.label}</p>
              <p className="text-gray-700">
                {plan.amountMzn} MZN {plan.note && <span className="text-sm text-gray-500">({plan.note})</span>}
              </p>
            </div>
          ))}
      </div>

      <p className="mt-8 text-sm text-gray-500">
        Pagamento por M-Pesa, e-Mola, mKesh, transferência bancária ou depósito com comprovativo
        pelo WhatsApp — confirmado pela nossa equipa.
      </p>
    </div>
  );
}
