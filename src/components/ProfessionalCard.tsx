import Link from "next/link";
import Image from "next/image";
import { RatingStars } from "./RatingStars";
import { VerificationBadges } from "./VerificationBadges";
import { computeBadges } from "@/lib/ratings";

export type ProfessionalCardData = {
  slug: string;
  fullName: string;
  businessName: string | null;
  photoUrl: string | null;
  bio: string | null;
  city: { name: string };
  zones: string[];
  ratingAverage: number | null;
  ratingCount: number;
  phoneVerifiedAt: Date | null;
  identityVerifiedAt: Date | null;
  fullyVerifiedAt: Date | null;
  featured?: boolean;
};

// Deliberately does NOT render phone/WhatsApp — contact is gated behind the
// profile page's reveal form (brief section 17 Q4). Cards only sell the click-through.
export function ProfessionalCard({ professional }: { professional: ProfessionalCardData }) {
  const badges = computeBadges(professional, professional.ratingAverage, professional.ratingCount);

  return (
    <Link
      href={`/profissional/${professional.slug}`}
      className={`flex gap-4 rounded-xl border bg-white p-4 hover:shadow-sm ${
        professional.featured
          ? "border-brand-300 ring-1 ring-brand-200"
          : "border-gray-200 hover:border-brand-300"
      }`}
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-gray-100">
        {professional.photoUrl ? (
          <Image src={professional.photoUrl} alt={professional.fullName} fill sizes="64px" className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xl font-semibold text-gray-400">
            {professional.fullName.charAt(0)}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        {professional.featured && (
          <span className="mb-1 inline-block rounded-full bg-brand-500 px-2 py-0.5 text-xs font-semibold text-white">
            Destaque
          </span>
        )}
        <h3 className="truncate font-semibold text-gray-900">
          {professional.businessName || professional.fullName}
        </h3>
        <p className="text-sm text-gray-500">
          {professional.city.name}
          {professional.zones.length > 0 ? ` · ${professional.zones.slice(0, 2).join(", ")}` : ""}
        </p>
        <div className="mt-1">
          <RatingStars average={professional.ratingAverage} count={professional.ratingCount} />
        </div>
        {professional.bio && (
          <p className="mt-1 line-clamp-2 text-sm text-gray-600">{professional.bio}</p>
        )}
        <div className="mt-2">
          <VerificationBadges badges={badges} />
        </div>
      </div>
    </Link>
  );
}
