import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isAdminSession } from "@/lib/auth";

const NAV = [
  { href: "/admin", label: "Resumo" },
  { href: "/admin/dashboard", label: "Indicadores" },
  { href: "/admin/profissionais", label: "Profissionais" },
  { href: "/admin/subscricoes", label: "Subscrições" },
  { href: "/admin/avaliacoes", label: "Avaliações" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const isAdmin = await isAdminSession(session);

  // Admin isn't a separate account type — it's a phone allow-list checked against
  // a normal session (see lib/auth.ts isAdminSession). Anyone whose phone isn't
  // ADMIN_PHONE gets redirected, whether or not they're logged in as something else.
  if (!isAdmin) {
    redirect("/registar-profissional");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-2 inline-block rounded bg-gray-900 px-2 py-0.5 text-xs font-medium text-white">
        Backoffice
      </div>
      <nav className="mb-6 flex gap-1 overflow-x-auto border-b border-gray-200 pb-px">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="tap-target flex items-center whitespace-nowrap px-3 text-sm font-medium text-gray-600 hover:text-brand-600"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
