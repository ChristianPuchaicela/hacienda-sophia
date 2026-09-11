// @spec-anchor: funcionales/institucional
//
// RF-001/RF-002: "El botón de WhatsApp abre una conversación prellenada
// (https://wa.me/<numero>?text=...) en menos de 1 clic desde cualquier
// página vía el header."

/** Construye un link `wa.me` a partir de un número en formato internacional
 * (solo dígitos, con código de país, sin `+` ni espacios — ej. "593987654321"). */
export function buildWhatsAppLink(numero: string, mensaje?: string): string {
  const digitsOnly = numero.replace(/\D/g, "");
  const base = `https://wa.me/${digitsOnly}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}
