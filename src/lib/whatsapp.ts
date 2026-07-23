// wa.me click-to-chat links — no WhatsApp Business API needed at MVP scale
// (brief section 10.3: save the paid API for Fase 2). Every professional
// profile and the support line use this same helper.

export function waLink(phone: string, message: string) {
  const digits = phone.replace(/[^\d]/g, ""); // wa.me wants digits only, no "+"
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function professionalContactMessage(professionalName: string) {
  return `Olá ${professionalName}, encontrei o seu perfil no Kanimambo Serviços e gostava de falar sobre um trabalho.`;
}

export function supportWhatsappLink(message: string) {
  const supportNumber = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "";
  return waLink(supportNumber, message);
}
