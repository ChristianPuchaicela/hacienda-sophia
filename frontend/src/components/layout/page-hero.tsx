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
          className="object-cover opacity-60"
          priority
        />
        {/* Overlay sutil para asegurar el contraste del texto sin oscurecer demasiado */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black/90" />
      </div>

      {/* Logo / Isotipo en la parte superior (nav area) */}
      <div className="absolute top-6 sm:top-12 inset-x-0 flex justify-center z-20 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative h-40 w-64 sm:h-52 sm:w-96 flex items-center justify-center overflow-hidden"
        >
          <Image
            src="/hacienda-sophia-isotipo.svg"
            alt="Logo Hacienda Sophia"
            fill
            className="object-contain p-2"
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
