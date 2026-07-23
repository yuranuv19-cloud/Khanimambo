import type { Metadata } from "next";

export const metadata: Metadata = { title: "Termos e Condições" };

// Placeholder legal text — brief section 15 explicitly requires a lawyer's review
// before launch ("Registo da empresa e NUIT... Cumprimento da legislação moçambicana
// de protecção de dados"). Do not treat this page as launch-ready as written.
export default function TermosPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Termos e Condições</h1>
      <p className="mb-6 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
        Rascunho — a rever por um advogado antes do lançamento (secção 15 do plano de produto).
      </p>
      <div className="space-y-4 text-gray-700">
        <p>
          O Kanimambo Serviços é uma plataforma que liga clientes a profissionais de serviços.
          Não somos parte no contrato de prestação de serviços entre cliente e profissional, nem
          somos responsáveis pela execução, qualidade ou preço do serviço prestado.
        </p>
        <p>
          Os profissionais são responsáveis pela veracidade das informações no seu perfil. A
          plataforma verifica identidade e contacto em diferentes níveis (ver selos de
          verificação), mas isto não constitui uma garantia de desempenho.
        </p>
        <p>
          Reservamo-nos o direito de suspender ou remover perfis que violem estes termos,
          recebam denúncias fundamentadas, ou não cumpram os requisitos mínimos de qualidade.
        </p>
      </div>
    </div>
  );
}
