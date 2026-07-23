// Seeds the launch categories (section 4.1 of the brief — 11 categories, not all 50,
// because "um site cheio de categorias vazias destrói a confiança do cliente logo na
// primeira visita") and a national city list.
//
// Only Maputo + Matola are marked isLaunchCity — that's where recruitment effort goes
// per Fase 1. Every other city still gets a real /servicos/[categoria]/[cidade] page
// for SEO, it just shows "ainda sem profissionais nesta zona" until pros sign up there.
// This reconciles brief section 17 Q1 ("Rovuma ao Maputo") with the Fase 1 city scope —
// flagged to the owner, not a silent assumption.

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIES = [
  { slug: "electricista", name: "Electricista", sortOrder: 1 },
  { slug: "canalizador", name: "Canalizador (Picheleiro)", sortOrder: 2 },
  { slug: "mecanico", name: "Mecânico", sortOrder: 3 },
  { slug: "pintor", name: "Pintor", sortOrder: 4 },
  { slug: "tecto-falso", name: "Tecto Falso / Gesso Cartonado", sortOrder: 5 },
  { slug: "limpeza", name: "Limpeza", sortOrder: 6 },
  { slug: "serralheiro", name: "Serralheiro", sortOrder: 7 },
  { slug: "carpinteiro", name: "Carpinteiro / Marceneiro", sortOrder: 8 },
  { slug: "tecnico-frio", name: "Técnico de Frio (Ar Condicionado)", sortOrder: 9 },
  { slug: "tecnico-electrodomesticos", name: "Técnico de Electrodomésticos", sortOrder: 10 },
  { slug: "jardineiro", name: "Jardineiro", sortOrder: 11 },
];

const CITIES = [
  { slug: "maputo", name: "Maputo", province: "Cidade de Maputo", isLaunchCity: true },
  { slug: "matola", name: "Matola", province: "Maputo Província", isLaunchCity: true },
  { slug: "beira", name: "Beira", province: "Sofala", isLaunchCity: false },
  { slug: "nampula", name: "Nampula", province: "Nampula", isLaunchCity: false },
  { slug: "tete", name: "Tete", province: "Tete", isLaunchCity: false },
  { slug: "quelimane", name: "Quelimane", province: "Zambézia", isLaunchCity: false },
  { slug: "pemba", name: "Pemba", province: "Cabo Delgado", isLaunchCity: false },
  { slug: "xai-xai", name: "Xai-Xai", province: "Gaza", isLaunchCity: false },
  { slug: "inhambane", name: "Inhambane", province: "Inhambane", isLaunchCity: false },
  { slug: "chimoio", name: "Chimoio", province: "Manica", isLaunchCity: false },
  { slug: "lichinga", name: "Lichinga", province: "Niassa", isLaunchCity: false },
];

async function main() {
  for (const category of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }

  for (const city of CITIES) {
    await prisma.city.upsert({
      where: { slug: city.slug },
      update: city,
      create: city,
    });
  }

  console.log(`Seeded ${CATEGORIES.length} categories and ${CITIES.length} cities.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
