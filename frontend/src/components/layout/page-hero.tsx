"use client";
// @spec-anchor: diseno/sistema-tipografico

import Image from "next/image";
import { motion } from "framer-motion";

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
  return (
    <section className="relative h-screen min-h-[600px] w-full flex flex-col items-center justify-center overflow-hidden bg-zinc-950">
      <div className="absolute inset-0 z-0 bg-black">
        <Image
          src={backgroundImage}
          alt={title}
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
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
            src="/hero/hacienda-sophia-logotipo-ecuador.png"
            alt="Logo Hacienda Sophia"
            fill
            sizes="(max-width: 640px) 96px, (max-width: 1024px) 128px, 160px"
            className="object-contain object-left"
          />
        </motion.div>
      </div>

      {/* Contenido (Textos) */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 w-full max-w-5xl mt-12 sm:mt-24">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-5xl sm:text-7xl md:text-8xl lg:text-[100px] font-medium tracking-tighter text-white mb-8 drop-shadow-xl"
        >
          {title}
        </motion.h1>

        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="text-xl sm:text-3xl md:text-4xl text-white/90 font-light tracking-wide max-w-3xl drop-shadow-md"
          >
            {subtitle}
          </motion.p>
        )}
      </div>
    </section>
  );
}
