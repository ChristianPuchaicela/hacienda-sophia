// @spec-anchor: funcionales/galeria
// @spec-anchor: funcionales/seo-tecnico
// @spec-anchor: diseno/sistema-tipografico
// @spec-anchor: diseno/sistema-de-color-y-espaciado
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getEjemplarBySlug, EJEMPLAR_TIPO_PRODUCTO_LABELS } from "@/lib/cms/ejemplar";
import { RichText } from "@/components/ui/rich-text";
import { StaggerContainer, FadeIn, ScaleIn } from "@/components/ui/animated-content";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export async function generateMetadata(props: PageProps<"/galeria/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const ejemplar = await getEjemplarBySlug(slug);

  if (!ejemplar || ejemplar.en_venta) return { title: "Ejemplar no encontrado" };

  const description = `${EJEMPLAR_TIPO_PRODUCTO_LABELS[ejemplar.tipo_producto]} — ${ejemplar.raza ?? "genética Brahman"}. Ejemplar de la hacienda, no está en venta.`;
  const imagenPrincipal = ejemplar.fotos[0]?.url;

  return {
    title: ejemplar.nombre,
    description,
    alternates: { canonical: `/galeria/${slug}` },
    openGraph: {
      title: ejemplar.nombre,
      description,
      images: imagenPrincipal ? [imagenPrincipal] : undefined,
    },
  };
}

// auditoría 2026-09-17: ver nota en app/page.tsx (ISR + build aislado de Docker).
export const dynamic = "force-dynamic";

export default async function EjemplarGaleriaPage(props: PageProps<"/galeria/[slug]">) {
  const { slug } = await props.params;
  const ejemplar = await getEjemplarBySlug(slug);

  // funcionales/galeria: esta ficha es solo para ejemplares de exhibición
  // (en_venta=false) — los que sí se venden viven en /genetica/[slug].
  if (!ejemplar || ejemplar.en_venta) {
    notFound();
  }

  const [fotoPrincipal, ...otrasFotos] = ejemplar.fotos;

  return (
    <StaggerContainer className="mx-auto w-full page-gutter-x py-detail-fluid">
      {/* Botón de regreso */}
      <FadeIn direction="down" delay={0.1} className="max-w-6xl mx-auto mb-6">
        <Link
          href="/galeria"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 px-4 py-2 rounded-full transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a la galería
        </Link>
      </FadeIn>

      {/* HEADER: Centrado arriba para mejor distribución */}
      <FadeIn direction="up" delay={0.15} className="max-w-4xl mx-auto text-center space-y-4 mb-12">
        <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-primary/80">
          Ejemplar de la hacienda — no está en venta
        </span>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight font-serif text-foreground bg-gradient-to-br from-primary to-primary/60 bg-clip-text text-transparent pb-1">
          {ejemplar.nombre}
        </h1>

        {(ejemplar.raza || ejemplar.categoria) && (
          <p className="text-lg text-muted-foreground font-medium flex items-center justify-center gap-3">
            {ejemplar.raza}
            {ejemplar.raza && ejemplar.categoria ? <span className="opacity-30">|</span> : null}
            <span className="text-foreground/70">{ejemplar.categoria}</span>
          </p>
        )}
      </FadeIn>

      <div className="grid lg:grid-cols-12 gap-detail-fluid items-start max-w-6xl mx-auto">

        {/* COLUMNA IZQUIERDA: Galería Visual */}
        <div className="lg:col-span-5 space-y-6">
          <ScaleIn>
            {fotoPrincipal ? (
              <div className="relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-[2rem] border border-border shadow-xl bg-zinc-50 dark:bg-zinc-900/50">
                <Image
                  src={fotoPrincipal.url}
                  alt={fotoPrincipal.alternativeText || ejemplar.nombre}
                  fill
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover transition-transform duration-1000 hover:scale-105 ease-out"
                  priority
                />
              </div>
            ) : (
              <div className="relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-[2rem] border border-border shadow-sm bg-muted flex items-center justify-center">
                <span className="text-muted-foreground font-medium">Imagen no disponible</span>
              </div>
            )}
          </ScaleIn>

          {otrasFotos.length > 0 ? (
            <FadeIn direction="up" delay={0.2} className="max-w-md mx-auto">
              <div className="grid grid-cols-4 gap-3">
                {otrasFotos.map((foto) => (
                  <div
                    key={foto.id}
                    className="relative aspect-square overflow-hidden rounded-xl shadow-sm border border-border/50 group bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Image
                      src={foto.url}
                      alt={foto.alternativeText || ejemplar.nombre}
                      fill
                      sizes="(min-width: 1024px) 10vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110 ease-out"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
                  </div>
                ))}
              </div>
            </FadeIn>
          ) : null}
        </div>

        {/* COLUMNA DERECHA: Palmarés y Genealogía (sin caja de compra — no está en venta) */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          <div className="grid sm:grid-cols-2 gap-8">
            <FadeIn direction="up" delay={0.2}>
              <section aria-labelledby="palmares-heading" className="space-y-4">
                <h2 id="palmares-heading" className="text-xl font-serif font-bold tracking-tight flex items-center gap-3 text-foreground">
                  Palmarés
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-border to-transparent"></div>
                </h2>
                {ejemplar.palmares ? (
                  <div className="prose prose-sm prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                    <RichText text={ejemplar.palmares} />
                  </div>
                ) : (
                  <p className="text-muted-foreground/60 italic text-sm">Sin registros de palmarés publicados.</p>
                )}
              </section>
            </FadeIn>

            <FadeIn direction="up" delay={0.3}>
              <section aria-labelledby="genealogia-heading" className="space-y-4">
                <h2 id="genealogia-heading" className="text-xl font-serif font-bold tracking-tight flex items-center gap-3 text-foreground">
                  Genealogía
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-border to-transparent"></div>
                </h2>
                {ejemplar.genealogia ? (
                  <div className="prose prose-sm prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                    <RichText text={ejemplar.genealogia} />
                  </div>
                ) : (
                  <p className="text-muted-foreground/60 italic text-sm">Sin registros genealógicos publicados.</p>
                )}
              </section>
            </FadeIn>
          </div>
        </div>

      </div>
    </StaggerContainer>
  );
}
