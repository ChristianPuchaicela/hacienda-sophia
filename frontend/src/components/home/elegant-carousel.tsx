"use client";
// @spec-anchor: diseno/hero-carousel
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { cn } from "cn";

const AUTO_ADVANCE_MS = 6000;

interface Slide {
  titulo: string;
  subtitulo: string;
  descripcion: string;
  /** Descripción de la foto que va acá — ver "Pendiente" más abajo. */
  imagenPendiente: string;
  imagen?: string;
}

/**
 * Contenido real, tal como lo define specs/07-diseno-ui/hero-carousel.md
 * (tabla "Contenido de los slides") — no es un placeholder de texto.
 *
 * Las FOTOS sí son un placeholder deliberado: el spec pide fotografía real
 * de Hacienda Sophia y dice explícitamente que las imágenes de demo
 * (cdn.21st.dev) deben reemplazarse antes de producción — no hay ninguna
 * foto real disponible todavía para tomar su lugar, así que cada slide
 * muestra qué foto va ahí en vez de una imagen de stock/inventada. Cuando
 * haya fotos reales, agregarlas a frontend/public/hero/ y reemplazar el
 * bloque de placeholder de abajo por <Image src="/hero/slide-N.jpg" ... />.
 */
const SLIDES: Slide[] = [
  {
    titulo: "Hacienda Sophia",
    subtitulo: "Genética que deja huella",
    descripcion: "Trabajo, genética y pasión por el Brahman.",
    imagenPendiente: "Ejemplar campeón (ej. HS Heredera)",
  },
  {
    titulo: "Construyendo el futuro de nuestra ganadería",
    subtitulo: "Genética, sanidad y compromiso",
    descripcion: "Certificados Agrocalidad libres de TB y Brucelosis.",
    imagenPendiente: "Hato / paisaje de la hacienda",
    imagen: "/hero/hacienda-sophia-nosotros-ecuador.jpg",
  },
  {
    titulo: "Genética que habla en la pista",
    subtitulo: "Palmarés 2026",
    descripcion: "Gran Campeona ASOGAN 2026, ganadora Feria Balzar 2026.",
    imagenPendiente: "Ejemplar en pista de exposición",
  },
  {
    titulo: "Trabajo, genética y pasión por el Brahman",
    subtitulo: "Programa de biotecnología reproductiva",
    descripcion: "Transferencia de embriones y aspiración folicular.",
    imagenPendiente: "Laboratorio / proceso reproductivo",
  },
];

export function ElegantCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((next: number) => {
    setIndex(((next % SLIDES.length) + SLIDES.length) % SLIDES.length);
  }, []);

  // Avanza cada 6s y se pausa al pasar el mouse (criterio de aceptación de
  // diseno/hero-carousel). Reinicia el temporizador tanto en avance
  // automático como en navegación manual — sensación consistente en ambos
  // casos.
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, [paused, index]);

  const slide = SLIDES[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Presentación de Hacienda Sophia"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-lg border border-border"
    >
      <div className="grid min-h-[420px] grid-cols-1 md:grid-cols-2">
        <div className="flex flex-col justify-center gap-1 p-8 sm:p-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
            >
              <p className="text-sm font-medium tracking-wide text-primary uppercase">
                {slide.subtitulo}
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                {slide.titulo}
              </h1>
              <p className="mt-3 max-w-md text-muted-foreground">{slide.descripcion}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative flex h-full min-h-[240px] w-full items-center justify-center bg-muted/40 md:min-h-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
            >
              {slide.imagen ? (
                <Image
                  src={slide.imagen}
                  alt={slide.titulo}
                  fill
                  className="object-cover"
                  priority={index === 0}
                />
              ) : (
                <p className="flex h-full items-center justify-center text-sm text-muted-foreground p-8 text-center">
                  Foto pendiente: {slide.imagenPendiente}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <button
        type="button"
        aria-label="Slide anterior"
        onClick={() => goTo(index - 1)}
        className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full border border-border bg-background/80 p-2 backdrop-blur transition-colors hover:bg-muted"
      >
        <ArrowLeft className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Slide siguiente"
        onClick={() => goTo(index + 1)}
        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full border border-border bg-background/80 p-2 backdrop-blur transition-colors hover:bg-muted"
      >
        <ArrowRight className="size-4" />
      </button>

      <div className="absolute inset-x-0 bottom-0 flex gap-1 p-3" aria-hidden="true">
        {SLIDES.map((_, i) => (
          <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-border">
            {i === index ? (
              <div
                key={index}
                className="h-full bg-primary"
                style={{
                  animation: `hero-progress ${AUTO_ADVANCE_MS}ms linear forwards`,
                  animationPlayState: paused ? "paused" : "running",
                }}
              />
            ) : (
              <div className={cn("h-full bg-primary", i > index && "opacity-0")} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
