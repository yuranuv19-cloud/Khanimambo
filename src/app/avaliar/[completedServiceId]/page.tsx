import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ReviewForm } from "@/components/ReviewForm";

export const metadata: Metadata = { title: "Avaliar serviço" };

// Deliberately public (no login) — brief section 8.2's whole strategy for
// getting reviews at launch relies on a WhatsApp link the professional shares
// after marking a job done. Forcing a client account here would kill that.
// Fraud protection is the phone-match check in POST /api/reviews, not a login wall.
export default async function AvaliarPage({
  params,
  searchParams,
}: {
  params: Promise<{ completedServiceId: string }>;
  searchParams: Promise<{ phone?: string }>;
}) {
  const { completedServiceId } = await params;
  const { phone } = await searchParams;

  const completedService = await db.completedService.findUnique({
    where: { id: completedServiceId },
    include: { professional: true, review: true },
  });

  if (!completedService) notFound();

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="mb-1 text-2xl font-bold text-gray-900">Avaliar o serviço</h1>
      <p className="mb-6 text-gray-600">
        Com {completedService.professional.businessName || completedService.professional.fullName}
      </p>

      {completedService.review ? (
        <p className="rounded-lg bg-gray-50 p-4 text-gray-600">Este serviço já foi avaliado. Obrigado!</p>
      ) : (
        <ReviewForm completedServiceId={completedService.id} prefillPhone={phone} />
      )}
    </div>
  );
}
