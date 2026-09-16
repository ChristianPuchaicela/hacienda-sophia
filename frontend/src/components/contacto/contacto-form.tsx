"use client";
// @spec-anchor: funcionales/institucional
// @spec-anchor: analytics/ga4-eventos
// @spec-anchor: no-funcionales/consistencia-cross-browser
import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { enviarMensajeContacto, type ContactoFormState } from "@/app/contacto/actions";
import { trackEvent } from "@/lib/analytics/track";

const initialState: ContactoFormState = { status: "idle" };

export function ContactoForm() {
  const [state, formAction, pending] = useActionState(enviarMensajeContacto, initialState);

  // ANL: `generate_lead` — "Envío del formulario de contacto" (ver
  // specs/05-analytics/ga4-eventos.md). En un efecto, no durante el render,
  // y atado a `state.status` para que dispare una sola vez por envío.
  useEffect(() => {
    if (state.status === "success") {
      trackEvent("generate_lead", { form_name: "contacto" });
    }
  }, [state.status]);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-lg border border-border bg-muted/30 p-6">
        <p className="font-medium text-foreground">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {/* Honeypot (no-funcionales/proteccion-formulario-contacto): campo
          real en el DOM pero invisible para una persona (fuera de
          pantalla, sin afectar el layout ni el tab order) — los bots que
          autocompletan formularios sí lo llenan, y actions.ts lo usa para
          descartar el envío sin decirle al bot que lo detectó. */}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden">
        <label htmlFor="sitio_web">Sitio web</label>
        <input
          id="sitio_web"
          name="sitio_web"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="nombre" className="text-sm font-medium text-foreground">
          Nombre
        </label>
        <input
          id="nombre"
          name="nombre"
          type="text"
          required
          minLength={2}
          maxLength={100}
          // Mismo criterio que el servidor (contacto/actions.ts) — esto es
          // solo UX (feedback inmediato), la validación real es la del
          // Server Action, que un request armado a mano se saltaría esto.
          pattern="[\p{L}\p{M}][\p{L}\p{M}\s'.-]{1,99}"
          title="Solo letras, espacios, apóstrofes y guiones — sin números ni símbolos."
          autoComplete="name"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-invalid={Boolean(state.fieldErrors?.nombre)}
        />
        {state.fieldErrors?.nombre ? (
          <p className="text-sm text-destructive">{state.fieldErrors.nombre}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
        {state.fieldErrors?.email ? (
          <p className="text-sm text-destructive">{state.fieldErrors.email}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="telefono" className="text-sm font-medium text-foreground">
          Teléfono <span className="text-muted-foreground">(opcional)</span>
        </label>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          inputMode="numeric"
          minLength={7}
          maxLength={15}
          pattern="[0-9]{7,15}"
          title="Solo números — sin espacios, guiones ni símbolos (7 a 15 dígitos)."
          autoComplete="tel"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-invalid={Boolean(state.fieldErrors?.telefono)}
        />
        {state.fieldErrors?.telefono ? (
          <p className="text-sm text-destructive">{state.fieldErrors.telefono}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="mensaje" className="text-sm font-medium text-foreground">
          Mensaje
        </label>
        <textarea
          id="mensaje"
          name="mensaje"
          rows={5}
          required
          minLength={10}
          maxLength={2000}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-invalid={Boolean(state.fieldErrors?.mensaje)}
        />
        {state.fieldErrors?.mensaje ? (
          <p className="text-sm text-destructive">{state.fieldErrors.mensaje}</p>
        ) : null}
      </div>

      {state.status === "error" && state.message ? (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Enviando…" : "Enviar mensaje"}
      </Button>
    </form>
  );
}
