// @spec-anchor: arquitectura/autenticacion-backend
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";

export interface SesionStaff {
  email: string;
  rol: string;
}

/**
 * auditoría 2026-09-14: el JWT de sesión de staff ya no vive en
 * `localStorage` (leíble por cualquier XSS del mismo sitio) — el Backend
 * lo entrega como cookie httpOnly (`Set-Cookie`, ver
 * `backend/src/auth/auth.controller.ts`). No hay ningún valor de token
 * que este módulo lea, guarde o mande a mano: todo fetch a un endpoint
 * de staff manda `credentials: "include"` para que el navegador adjunte
 * esa cookie por su cuenta — ver `authFetch` más abajo.
 */
export async function login(email: string, password: string): Promise<SesionStaff> {
  const res = await fetch(`${BACKEND_URL}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(errorBody?.message || "Credenciales inválidas o error de servidor");
  }

  return res.json();
}

/** Limpia la cookie de sesión en el servidor — antes esto solo borraba la
 * copia en `localStorage`, que ya no existe (JS no puede borrar una
 * cookie httpOnly desde el navegador). */
export async function logout(): Promise<void> {
  await fetch(`${BACKEND_URL}/auth/logout`, { method: "POST", credentials: "include" });
}

/**
 * Reemplaza el chequeo síncrono que antes hacía `staff/layout.tsx`
 * leyendo `localStorage` — imposible de replicar con una cookie httpOnly
 * (JS no puede leer su valor), así que ahora hay que preguntarle al
 * Backend. Devuelve `null` si no hay sesión válida (cookie ausente,
 * expirada o inválida) en vez de lanzar.
 */
export async function obtenerSesion(): Promise<SesionStaff | null> {
  const res = await fetch(`${BACKEND_URL}/auth/me`, { credentials: "include" });
  if (!res.ok) return null;
  return res.json();
}

/** Wrapper de `fetch` para el resto de los endpoints protegidos del panel
 * de staff — solo agrega `credentials: "include"`; ya no hay header
 * `Authorization` que armar a mano, la cookie httpOnly viaja sola. */
export function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  return fetch(input, { ...init, credentials: "include" });
}
