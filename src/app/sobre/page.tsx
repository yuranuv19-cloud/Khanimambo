import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sobre" };

export default function SobrePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Sobre nós</h1>
      <p className="text-gray-700">
        O Kanimambo Serviços liga rapidamente quem precisa de um serviço a um profissional de
        confiança perto de si — em Moçambique, com Moçambique em mente: pensado para telemóvel,
        para rede lenta e para o WhatsApp como forma natural de comunicar.
      </p>
      <p className="mt-4 text-gray-700">
        Não somos parte no contrato entre cliente e profissional — o nosso trabalho é gerar
        confiança: verificação, portefólio de trabalhos e avaliações reais, para que a escolha
        seja fácil e sem surpresas.
      </p>
    </div>
  );
}
