import Link from "next/link";
import { getSession, isAdminSession } from "@/lib/auth";

// Async server component: reads the session so the admin backoffice link only
// shows up for the one phone number that can actually use it — otherwise
// there is no in-product way to discover /admin exists at all.
export async function Header() {
  const session = await getSession();
  const isAdmin = await isAdminSession(session);

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand-600">
          Kanimambo <span className="text-leaf-600">Serviços</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium text-gray-700">
          <Link href="/servicos" className="hidden sm:inline hover:text-brand-600">
            Serviços
          </Link>
          <Link href="/como-funciona" className="hidden sm:inline hover:text-brand-600">
            Como funciona
          </Link>
          {isAdmin && (
            <Link href="/admin" className="hidden font-semibold text-leaf-700 hover:text-leaf-600 sm:inline">
              Admin
            </Link>
          )}
          <Link
            href="/registar-profissional"
            className="tap-target flex items-center rounded-lg bg-brand-500 px-3 py-2 text-white hover:bg-brand-600"
          >
            Sou profissional
          </Link>
        </nav>
      </div>
    </header>
  );
}
