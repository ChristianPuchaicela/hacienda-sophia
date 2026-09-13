"use client";
// @spec-anchor: diseno/hero-carousel
// @spec-anchor: diseno/sistema-tipografico
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";

const AUTO_ADVANCE_MS = 3500;

interface Slide {
  titulo: string;
  subtitulo: string;
  descripcion: string;
  imagenPendiente: string;
  imagen?: string;
}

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

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative h-screen min-h-[600px] w-full flex flex-col items-center justify-center overflow-hidden bg-zinc-950">
      {/* Video de fondo */}
      <div className="absolute inset-0 z-0 bg-black">
        <video
          autoPlay
          loop
          muted
          playsInline
          // poster="/hero/hacienda-sophia-ejemplo-ecuador.png"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/home/hacienda-sophia-hero-ecuador.mp4" type="video/mp4" />
        </video>
        {/* Overlay sutil para asegurar el contraste del texto sin oscurecer demasiado */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/60" />
      </div>

      {/* Logo / Isotipo en la parte superior izquierda */}
      <div className="absolute top-6 sm:top-10 left-6 sm:left-12 z-20 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative h-24 w-24 sm:h-32 sm:w-32 lg:h-40 lg:w-40 flex items-center justify-start overflow-hidden"
        >
          <Image
            src="/hacienda-sophia-isotipo.svg"
            alt="Logo Hacienda Sophia"
            fill
            sizes="(max-width: 640px) 96px, (max-width: 1024px) 128px, 160px"
            className="object-contain object-left"
          />
        </motion.div>
      </div>

      {/* Contenido principal centrado (Título y Eslogan) */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 w-full max-w-5xl">

        {/* Título Principal */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="text-5xl sm:text-7xl md:text-8xl lg:text-[100px] font-medium tracking-tighter text-white mb-8 drop-shadow-xl"
        >
          Hacienda Sophia
        </motion.h1>

        {/* Eslogan Rotativo (Subtítulos o Títulos de los slides) */}
        <div className="h-[80px] sm:h-[100px] flex items-center justify-center overflow-hidden w-full relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -30, filter: "blur(4px)" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 flex items-center justify-center"
            >
              <p className="text-xl sm:text-3xl md:text-4xl text-white/90 font-light tracking-wide max-w-3xl drop-shadow-md">
                {/* Usamos el título original de los slides como eslogan rotativo excepto para el primero que es redundante */}
                {index === 0 ? SLIDES[0].subtitulo : SLIDES[index].titulo}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Indicador de scroll */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
      >
        <span className="text-white/60 text-xs uppercase tracking-[0.2em] mb-3">Desliza para descubrir</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="w-[1.5px] h-12 bg-gradient-to-b from-white/90 to-transparent"
        />
      </motion.div>
    </section>
  );
}
