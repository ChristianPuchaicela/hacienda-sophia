"use client";
// @spec-anchor: diseno/sistema-tipografico
// @spec-anchor: no-funcionales/consistencia-cross-browser

import Image from "next/image";
import { LazyMotion, domAnimation, m } from "framer-motion";

interface PageHeroProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
}

export function PageHero({
  title,
  subtitle,
  backgroundImage = "/hero/hacienda-sophia-ejemplo-ecuador.png"
}: PageHeroProps) {
  const isVideo = backgroundImage.toLowerCase().endsWith('.mp4');

  return (
    <LazyMotion features={domAnimation}>
    <section className="relative h-screen-safe min-h-[600px] w-full flex flex-col items-center justify-center overflow-hidden bg-zinc-950">
      <div className="absolute inset-0 z-0 bg-black">
        {isVideo ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          >
            <source src={backgroundImage} type="video/mp4" />
          </video>
        ) : (
          <Image
            src={backgroundImage}
            alt={title}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        )}
        {/* Overlay sutil para asegurar el contraste del texto sin oscurecer demasiado */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/60" />
      </div>

      {/* Contenido (Textos) */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 w-full max-w-5xl mt-12 sm:mt-24">
        <m.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-5xl sm:text-7xl md:text-8xl lg:text-[100px] font-medium tracking-tighter text-white mb-8 drop-shadow-xl"
        >
          {title}
        </m.h1>

        {subtitle && (
          <m.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="text-xl sm:text-3xl md:text-4xl text-white/90 font-light tracking-wide max-w-3xl drop-shadow-md"
          >
            {subtitle}
          </m.p>
        )}
      </div>
    </section>
    </LazyMotion>
  );
}
