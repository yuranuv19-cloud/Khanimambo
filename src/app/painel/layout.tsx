import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

const NAV = [
  { href: "/painel", label: "Resumo" },
  { href: "/painel/perfil", label: "Perfil" },
  { href: "/painel/trabalhos", label: "Trabalhos" },
  { href: "/painel/pedidos", label: "Pedidos" },
  { href: "/painel/avaliacoes", label: "Avaliações" },
  { href: "/painel/subscricao", label: "Subscrição" },
];

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.kind !== "professional") {
    redirect("/registar-profissional");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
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
