import type { Metadata } from "next";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export const metadata: Metadata = { title: "Contacto" };

export default function ContactoPage() {
  const supportPhone = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Contacto</h1>
      <p className="mb-6 text-gray-700">
        Apoio ao cliente e ao profissional por WhatsApp — a forma mais rápida de falar connosco.
      </p>
      {supportPhone && (
        <WhatsAppButton phone={supportPhone} message="Olá, preciso de ajuda com o Kanimambo Serviços." />
      )}
      <p className="mt-6 text-sm text-gray-500">
        E-mail: <a href="mailto:ola@kanimamboservicos.co.mz" className="text-brand-600 underline">ola@kanimamboservicos.co.mz</a>
      </p>
    </div>
  );
}
