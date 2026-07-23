import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Kanimambo Serviços — Encontre o profissional certo, perto de si",
    template: "%s | Kanimambo Serviços",
  },
  description:
    "Electricistas, canalizadores, mecânicos, técnicos de frio e muito mais — verificados e avaliados por outros clientes em Moçambique.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e07316",
};

// Every page here reads live data (search results, ratings, dashboards) —
// static prerendering would bake in stale content and, worse, requires a
// reachable database at build time. Force per-request rendering app-wide
// instead of sprinkling this on every route.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-MZ">
      <body className="flex min-h-screen flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
