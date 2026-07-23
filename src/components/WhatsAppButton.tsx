import { waLink } from "@/lib/whatsapp";

// Section 10.2: "Botão 'Falar no WhatsApp' com mensagem já preenchida em todos os perfis."
// Per the launch decision (brief section 17 Q4), the professional's contact is only
// shown once a client has started a request — so this button must never be rendered
// on a card in a listing, only on a full profile page after that gate.
export function WhatsAppButton({
  phone,
  message,
  label = "Falar no WhatsApp",
}: {
  phone: string;
  message: string;
  label?: string;
}) {
  return (
    <a
      href={waLink(phone, message)}
      target="_blank"
      rel="noopener noreferrer"
      className="tap-target flex items-center justify-center gap-2 rounded-lg bg-leaf-500 px-4 py-3 font-semibold text-white hover:bg-leaf-600"
    >
      {label}
    </a>
  );
}
