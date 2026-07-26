import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-gray-600">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <div>
            <h3 className="mb-2 font-semibold text-gray-900">Kanimambo Serviços</h3>
            <p>Encontre o profissional certo, perto de si.</p>
          </div>
          <div className="flex flex-col gap-1">
            <Link href="/servicos" className="hover:text-brand-600">Serviços</Link>
            <Link href="/como-funciona" className="hover:text-brand-600">Como funciona</Link>
            <Link href="/precos" className="hover:text-brand-600">Preços</Link>
          </div>
          <div className="flex flex-col gap-1">
            <Link href="/sobre" className="hover:text-brand-600">Sobre</Link>
            <Link href="/contacto" className="hover:text-brand-600">Contacto</Link>
            <Link href="/registar-profissional" className="hover:text-brand-600">Sou profissional</Link>
          </div>
          <div className="flex flex-col gap-1">
            <Link href="/termos" className="hover:text-brand-600">Termos</Link>
            <Link href="/privacidade" className="hover:text-brand-600">Privacidade</Link>
          </div>
        </div>
        <p className="mt-6 flex items-center justify-between text-xs text-gray-400">
          <span>
            © {new Date().getFullYear()} Kanimambo Serviços. Ligamos clientes e profissionais —
            não somos parte no contrato de prestação de serviços.
          </span>
          {/* Always visible, not just to an already-logged-in admin — /admin itself
              redirects to /registar-profissional for anyone whose phone doesn't
              match ADMIN_PHONE, so this is a safe, permanent entry point. */}
          <Link href="/admin" className="shrink-0 pl-4 text-gray-300 hover:text-gray-500">
            Admin
          </Link>
        </p>
      </div>
    </footer>
  );
}
