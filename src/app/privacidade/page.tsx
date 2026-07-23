import type { Metadata } from "next";

export const metadata: Metadata = { title: "Política de Privacidade" };

// Placeholder — see note in termos/page.tsx. BI, NUIT and contact details are
// sensitive data (brief section 15) and must never be shown publicly; this page
// documents that commitment but the handling itself is enforced in the schema
// (Professional.biNumber / .nuit are never selected into any public-facing query).
export default function PrivacidadePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Política de Privacidade</h1>
      <p className="mb-6 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
        Rascunho — a rever por um advogado antes do lançamento (secção 15 do plano de produto).
      </p>
      <div className="space-y-4 text-gray-700">
        <p>
          Guardamos o número de BI e NUIT dos profissionais apenas para fins de verificação
          interna. Estes dados nunca são mostrados publicamente no perfil.
        </p>
        <p>
          O contacto (telefone/WhatsApp) de um profissional só é revelado a um cliente depois de
          este iniciar um pedido através da plataforma — nunca é exposto livremente numa listagem.
        </p>
        <p>
          Não vendemos nem partilhamos dados pessoais com terceiros para fins de publicidade.
        </p>
      </div>
    </div>
  );
}
