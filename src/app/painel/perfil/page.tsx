import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProfileEditForm } from "@/components/ProfileEditForm";

export default async function PainelPerfilPage() {
  const session = await getSession();
  const professional = await db.professional.findUniqueOrThrow({ where: { id: session!.id } });

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-gray-900">Editar perfil</h1>
      <ProfileEditForm initial={professional} />
    </div>
  );
}
