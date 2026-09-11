"use server";
// @spec-anchor: funcionales/institucional
//
// RF-002 solo pide el formulario de contacto en sí — a qué sistema llega el
// mensaje (correo, CRM, un endpoint del Backend API) no está definido en
// ningún spec todavía. Por ahora esta acción valida y deja constancia en el
// log del servidor; conectarla a un canal real de entrega es una decisión de
// producto pendiente (candidata a su propio spec en 02-funcionales o como
// nota técnica ampliada de `funcionales/institucional`).

export interface ContactoFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"nombre" | "email" | "mensaje", string>>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function enviarMensajeContacto(
  _prevState: ContactoFormState,
  formData: FormData,
): Promise<ContactoFormState> {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const mensaje = String(formData.get("mensaje") ?? "").trim();

  const fieldErrors: ContactoFormState["fieldErrors"] = {};
  if (!nombre) fieldErrors.nombre = "Ingresa tu nombre.";
  if (!email) {
    fieldErrors.email = "Ingresa tu correo.";
  } else if (!EMAIL_RE.test(email)) {
    fieldErrors.email = "Ingresa un correo válido.";
  }
  if (!mensaje) fieldErrors.mensaje = "Escribe tu mensaje.";

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", fieldErrors, message: "Revisa los campos marcados." };
  }

  // TODO(pendiente de spec): reemplazar este log por el envío real
  // (email/CRM/endpoint del Backend API) cuando esa decisión esté tomada.
  console.info("[contacto] nuevo mensaje recibido", {
    nombre,
    email,
    telefono: telefono || undefined,
    mensaje,
  });

  return {
    status: "success",
    message: "Gracias por escribirnos. Te responderemos a la brevedad.",
  };
}
