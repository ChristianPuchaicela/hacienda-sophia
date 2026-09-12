"use client";
// @spec-anchor: analytics/ga4-eventos
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { getStoredConsentChoice, updateConsent, type ConsentChoice } from "@/lib/analytics/consent";

// `useSyncExternalStore` (en vez de leer localStorage en un `useEffect` +
// `setState`) para que el primer render en el cliente coincida con el del
// servidor sin parpadeo ni warning de hidratación — el servidor y el primer
// paint del cliente usan `getServerSnapshot` ("ya decidido", banner oculto);
// recién después de hidratar se lee el valor real de localStorage.
const listeners = new Set<() => void>();

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => listeners.delete(onStoreChange);
}

function notifyListeners() {
  for (const listener of listeners) listener();
}

function getSnapshot(): ConsentChoice | null {
  return getStoredConsentChoice();
}

function getServerSnapshot(): ConsentChoice | null {
  return "granted";
}

/** Banner de cookies — ANL-003: solo se muestra si la persona no eligió
 * todavía. */
export function CookieConsentBanner() {
  const choice = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (choice !== null) return null;

  function elegir(nuevaEleccion: ConsentChoice) {
    updateConsent(nuevaEleccion);
    notifyListeners();
  }

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-4 py-4 shadow-lg sm:px-6"
    >
      <div className="mx-auto flex w-full container flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Usamos cookies analíticas para entender cómo se usa el sitio. Puedes aceptarlas o
          rechazarlas — el resto del contenido funciona igual.
        </p>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="sm" onClick={() => elegir("denied")}>
            Rechazar
          </Button>
          <Button size="sm" onClick={() => elegir("granted")}>
            Aceptar
          </Button>
        </div>
      </div>
    </div>
  );
}
