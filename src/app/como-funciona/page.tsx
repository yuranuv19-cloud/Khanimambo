import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Como funciona",
  description: "Como funciona o Kanimambo Serviços para clientes e profissionais.",
};

const CLIENT_STEPS = [
  { title: "Procure", text: "o serviço que precisa na sua zona." },
  { title: "Compare", text: "perfis, trabalhos anteriores e avaliações." },
  { title: "Fale", text: "directamente por WhatsApp depois de iniciar o pedido." },
  { title: "Avalie", text: "depois do trabalho feito e ajude outros clientes." },
];

const PRO_STEPS = [
  { title: "Registe-se", text: "nome, telefone, categoria e zona — menos de 3 minutos." },
  { title: "Confirme", text: "o seu número por SMS e envie o BI para verificação." },
  { title: "Complete o perfil", text: "fotos dos trabalhos que já fez, preços, disponibilidade." },
  { title: "Experimente grátis", text: "60 dias sem pagar nada." },
  { title: "Receba pedidos", text: "de clientes da sua zona por WhatsApp." },
];

export default function ComoFuncionaPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Como funciona</h1>

      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold text-brand-600">Para clientes</h2>
        <ol className="space-y-3">
          {CLIENT_STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">
                {i + 1}
              </span>
              <p className="text-gray-700">
                <strong>{step.title}</strong> {step.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-leaf-600">Para profissionais</h2>
        <ol className="space-y-3">
          {PRO_STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-leaf-500 text-sm font-bold text-white">
                {i + 1}
              </span>
              <p className="text-gray-700">
                <strong>{step.title}</strong> {step.text}
              </p>
            </li>
          ))}
        </ol>
        <Link
          href="/registar-profissional"
          className="mt-6 inline-block rounded-lg bg-leaf-500 px-5 py-3 font-semibold text-white hover:bg-leaf-600"
        >
          Criar o meu perfil
        </Link>
      </section>
    </div>
  );
}
