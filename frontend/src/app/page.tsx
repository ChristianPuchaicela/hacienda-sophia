// @spec-anchor: funcionales/redes-sociales
//
// El Hero real de Home es RF-017 (`diseno/hero-carousel`), todavía `draft` —
// no le corresponde a este spec. Acá solo se reemplaza el boilerplate de
// create-next-app por un placeholder mínimo y honesto, y se agrega la
// sección que sí pide este spec: el feed de Instagram embebido.
import { getInstitucional } from "@/lib/cms/institucional";
import { InstagramFeed } from "@/components/social/instagram-feed";

export default async function Home() {
  const institucional = await getInstitucional();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-16 sm:px-6">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Hacienda Sophia</h1>
        <p className="max-w-2xl text-muted-foreground">
          Genética Brahman, experiencias de agroturismo y eventos. Esta portada está en
          construcción — el diseño final del Hero es un spec aparte (`diseno/hero-carousel`).
        </p>
      </header>

      <section aria-labelledby="instagram-heading" className="max-w-2xl space-y-4">
        <h2 id="instagram-heading" className="text-2xl font-semibold tracking-tight">
          Síguenos en Instagram
        </h2>
        <InstagramFeed profileUrl={institucional?.redes_sociales?.instagram} />
      </section>
    </div>
  );
}
