// @spec-anchor: funcionales/paginas-legales
// @spec-anchor: diseno/sistema-tipografico
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: "Qué datos recopila Hacienda Sophia a través de este sitio, para qué los usa y cómo los gestiona.",
  alternates: { canonical: "/politica-privacidad" },
};

export default function PoliticaPrivacidadPage() {
  return (
    <div className="w-full bg-zinc-50 dark:bg-zinc-950 min-h-screen">
      <div className="mx-auto w-full container px-4 sm:px-6 py-24 md:py-32">
        <div className="max-w-3xl mx-auto space-y-4 mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary">
            Política de Privacidad
          </h1>
          <div className="h-1 w-20 bg-primary rounded-full" />
          <p className="text-muted-foreground pt-2">
            Esta página describe, en lenguaje simple, qué datos recopila este
            sitio y para qué se usan — únicamente lo que realmente hacemos,
            sin prácticas genéricas que no correspondan.
          </p>
        </div>

        <div className="max-w-3xl mx-auto prose prose-zinc dark:prose-invert text-foreground/80 space-y-8">
          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              1. Formulario de contacto
            </h2>
            <p>
              El formulario de la página de{" "}
              <a href="/contacto" className="underline hover:text-primary">
                Contacto
              </a>{" "}
              pide nombre, correo, teléfono (opcional) y mensaje. Hoy ese
              mensaje se registra únicamente en los registros técnicos
              (logs) del servidor — todavía no está conectado a un correo o
              sistema de gestión de contactos (CRM); esa conexión es una
              tarea pendiente. El formulario tiene además un campo oculto
              (honeypot) y un límite de envíos por dirección IP, cuyo único
              propósito es evitar spam automatizado — no se usan para
              perfilar a quien escribe.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              2. Cookies y analítica
            </h2>
            <p>
              Este sitio usa Google Tag Manager para, en el futuro,
              incorporar analítica de visitas (Google Analytics). Por
              defecto, ningún dato de analítica se envía hasta que aceptes
              el aviso de cookies que aparece al entrar al sitio — la
              elección &ldquo;denegado&rdquo; es el punto de partida (Google
              Consent Mode). Tu elección (aceptar o rechazar) se guarda en el
              almacenamiento local de tu navegador (
              <code>localStorage</code>) para no volver a preguntarte en
              cada visita; no se guarda en ningún servidor.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              3. WhatsApp y redes sociales
            </h2>
            <p>
              Los botones de WhatsApp, Instagram, TikTok y Facebook te llevan
              directo a esas plataformas externas — Hacienda Sophia no
              recopila ni almacena tu número ni tu usuario por el solo hecho
              de hacer clic en esos enlaces. Lo que compartas dentro de esas
              plataformas se rige por sus propias políticas de privacidad.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              4. Con quién se comparte la información
            </h2>
            <p>
              No vendemos ni compartimos tus datos con terceros para fines
              publicitarios. Los datos de una reserva se comparten
              únicamente con quien procesa el pago cuando corresponde
              (Kushki, para el cargo con tarjeta) y con el equipo de
              Hacienda Sophia para operar la hacienda y las experiencias.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              5. Tus derechos
            </h2>
            <p>
              Puedes solicitar acceder, corregir o eliminar los datos que
              nos hayas dejado (por ejemplo, los de una reserva) escribiendo
              a través del{" "}
              <a href="/contacto" className="underline hover:text-primary">
                formulario de contacto
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
