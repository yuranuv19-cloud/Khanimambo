import Link from "next/link";

export function CategoryGrid({
  categories,
  citySlug,
}: {
  categories: { slug: string; name: string }[];
  citySlug?: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={citySlug ? `/servicos/${category.slug}/${citySlug}` : `/servicos/${category.slug}`}
          className="tap-target flex items-center justify-center rounded-lg border border-gray-200 bg-white px-3 py-4 text-center text-sm font-medium text-gray-800 hover:border-brand-300 hover:bg-brand-50"
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}
