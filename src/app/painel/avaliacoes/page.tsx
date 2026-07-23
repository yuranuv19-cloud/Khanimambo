import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { RatingStars } from "@/components/RatingStars";
import { ReviewResponder } from "@/components/ReviewResponder";

export default async function PainelAvaliacoesPage() {
  const session = await getSession();
  const reviews = await db.review.findMany({
    where: { professionalId: session!.id },
    orderBy: { createdAt: "desc" },
    include: { response: true },
  });

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-gray-900">Avaliações recebidas</h1>
      {reviews.length === 0 ? (
        <p className="text-gray-500">Ainda sem avaliações.</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-lg border border-gray-200 p-4">
              {review.status === "FLAGGED" && (
                <span className="mb-2 inline-block rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                  Denunciada — em análise pela equipa
                </span>
              )}
              <RatingStars average={review.overallRating} count={1} />
              {review.isReference && (
                <p className="mt-1 text-xs text-gray-400">Referência importada — não conta na sua média</p>
              )}
              {review.comment && <p className="mt-2 text-gray-700">{review.comment}</p>}

              {review.response ? (
                <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm">
                  <p className="font-medium text-gray-800">A sua resposta</p>
                  <p className="text-gray-600">{review.response.message}</p>
                </div>
              ) : (
                <ReviewResponder reviewId={review.id} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
