"use server";
// @spec-anchor: funcionales/institucional
// @spec-anchor: no-funcionales/rendimiento-seo-seguridad
// @spec-anchor: no-funcionales/proteccion-formulario-contacto
//
// RF-002 solo pide el formulario de contacto en sí — a qué sistema llega el
// mensaje (correo, CRM, un endpoint del Backend API) no está definido en
// ningún spec todavía. Por ahora esta acción valida y deja constancia en el
// log del servidor; conectarla a un canal real de entrega es una decisión de
// producto pendiente (candidata a su propio spec en 02-funcionales o como
// nota técnica ampliada de `funcionales/institucional`).
//
// Validación (auditoría 2026-09-15): esta acción corre en el servidor (Next
// Server Action), así que es la barrera real — la del navegador (atributos
// del <input> en contacto-form.tsx) es solo UX, un request armado a mano se
// la salta por completo. Nota importante sobre `mensaje`: no se filtra por
// lista de caracteres permitidos como sí se hace con nombre/teléfono — un
// campo de texto libre legítimamente necesita puntuación, acentos, y hasta
// un "<" ocasional ("menos de 100 cabezas"). La defensa correcta contra
// XSS/inyección en texto libre no es una lista blanca de caracteres, es
// nunca renderizarlo como HTML crudo (este proyecto no usa
// `dangerouslySetInnerHTML` con texto de usuario en ningún lugar — React
// escapa `{mensaje}` automáticamente) — acá solo se acota longitud y se
// limpian caracteres de control (no imprimibles), que es la protección que
// sí tiene sentido para un campo de texto libre.

import { headers } from "next/headers";

export interface ContactoFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"nombre" | "email" | "telefono" | "mensaje", string>>;
}

// Letras (con acentos/ñ vía \p{L}, requiere el flag "u"), espacios, y los
// signos razonables en un nombre compuesto: apóstrofe ("O'Higgins"), guion
// ("María José-Pérez") y punto (iniciales, "J. Pérez"). Nada de dígitos ni
// símbolos — así cierra "solo texto, nada de caracteres especiales".
const NOMBRE_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s'.-]{1,99}$/u;
const NOMBRE_MIN = 2;
const NOMBRE_MAX = 100;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX = 254; // límite técnico real de un correo (RFC 5321).

// Solo dígitos — sin "+", espacios ni guiones, tal como se pidió. 7-15
// dígitos cubre desde un fijo local (7) hasta el máximo de un número E.164
// completo (15).
const TELEFONO_RE = /^[0-9]{7,15}$/;

const MENSAJE_MIN = 10;
const MENSAJE_MAX = 2000;
// Caracteres de control/no imprimibles (nulos, escapes de terminal, etc.) —
// nunca legítimos en un mensaje de texto; \n y \t sí se conservan.
const CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

// auditoría 2026-09-16 (no-funcionales/proteccion-formulario-contacto):
// esta acción corre en el servidor (Server Action, no un endpoint del
// Backend API) y hoy no tenía ninguna defensa contra spam/bots más allá
// de la validación de campos de arriba. Rate limit en memoria (alcanza
// para esta escala, mismo criterio que arquitectura/rate-limiting en el
// Backend — sin Redis, un solo proceso Node vía docker-compose).
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_ENVIOS = 3;
const enviosPorIp = new Map<string, number[]>();

async function obtenerIpCliente(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "desconocida";
}

function superaLimite(ip: string): boolean {
  const ahora = Date.now();
  const previos = (enviosPorIp.get(ip) ?? []).filter(
    (marca) => ahora - marca < RATE_LIMIT_WINDOW_MS,
  );
  if (previos.length >= RATE_LIMIT_MAX_ENVIOS) {
    enviosPorIp.set(ip, previos);
    return true;
  }
  previos.push(ahora);
  enviosPorIp.set(ip, previos);
  return false;
}

export async function enviarMensajeContacto(
  _prevState: ContactoFormState,
  formData: FormData,
): Promise<ContactoFormState> {
  // Honeypot: campo oculto visualmente (contacto-form.tsx) que ningún
  // usuario real llena — si viene con contenido, es un bot. Se responde
  // como si el envío fuera exitoso (no delatarlo) sin procesar nada.
  if (String(formData.get("sitio_web") ?? "").trim()) {
    console.info("[contacto] envío bloqueado (honeypot)");
    return {
      status: "success",
      message: "Gracias por escribirnos. Te responderemos a la brevedad.",
    };
  }

  const ip = await obtenerIpCliente();
  if (superaLimite(ip)) {
    return {
      status: "error",
      message: "Demasiados intentos. Espera unos minutos antes de volver a escribirnos.",
    };
  }

  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const mensaje = String(formData.get("mensaje") ?? "")
    .replace(CONTROL_CHARS_RE, "")
    .trim();

  const fieldErrors: ContactoFormState["fieldErrors"] = {};

  if (!nombre) {
    fieldErrors.nombre = "Ingresa tu nombre.";
  } else if (nombre.length < NOMBRE_MIN || nombre.length > NOMBRE_MAX) {
    fieldErrors.nombre = `El nombre debe tener entre ${NOMBRE_MIN} y ${NOMBRE_MAX} caracteres.`;
  } else if (!NOMBRE_RE.test(nombre)) {
    fieldErrors.nombre = "El nombre solo puede tener letras, espacios, apóstrofes y guiones — sin números ni símbolos.";
  }

  if (!email) {
    fieldErrors.email = "Ingresa tu correo.";
  } else if (email.length > EMAIL_MAX) {
    fieldErrors.email = "Ese correo es demasiado largo.";
  } else if (!EMAIL_RE.test(email)) {
    fieldErrors.email = "Ingresa un correo válido.";
  }

  // Opcional (ver contacto-form.tsx) — solo se valida el formato si vino algo.
  if (telefono && !TELEFONO_RE.test(telefono)) {
    fieldErrors.telefono = "El teléfono solo puede tener números (7 a 15 dígitos, sin espacios ni símbolos).";
  }

  if (!mensaje) {
    fieldErrors.mensaje = "Escribe tu mensaje.";
  } else if (mensaje.length < MENSAJE_MIN) {
    fieldErrors.mensaje = `Cuéntanos un poco más — mínimo ${MENSAJE_MIN} caracteres.`;
  } else if (mensaje.length > MENSAJE_MAX) {
    fieldErrors.mensaje = `El mensaje no puede superar los ${MENSAJE_MAX} caracteres.`;
  }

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
