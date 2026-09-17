"use client";

import { useState } from "react";
import Image from "next/image";
import { EmptyState } from "@/components/ui/empty-state";
import type { InstitucionalValor } from "@/lib/cms/types";

export function ValoresGrid({ valores }: { valores?: InstitucionalValor[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!valores || valores.length === 0) {
    return (
      <EmptyState
        title="Valores corporativos pendientes de publicar"
        description="Estamos trabajando en esto. Vuelve pronto."
      />
    );
  }

  // Respaldo mientras un valor no tenga imagen propia subida en el CMS
  // (cms/src/components/compartido/valor.json — campo opcional a propósito,
  // para no romper valores ya publicados antes de que existiera el campo).
  const bgImagesRespaldo = [
    "/hero/hacienda-sophia-ejemplo-ecuador.png",
    "/hero/hacienda-sophia-genetica-ecuador.png",
    "/hero/hacienda-sophia-nosotros-ecuador.jpg",
  ];

  return (
    <div className="flex flex-col sm:flex-row w-full h-[600px] lg:h-[550px] gap-cards-fluid">
      {valores.map((valor, idx) => {
        const isActive = activeIndex === idx;
        const bgImage = valor.imagen?.url ?? bgImagesRespaldo[idx % bgImagesRespaldo.length];

        return (
          <div
            key={valor.id}
            onClick={() => setActiveIndex(idx)}
            className={`
              relative flex cursor-pointer overflow-hidden rounded-[2rem] transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] group
              ${isActive ? 'flex-[4] lg:flex-[5] shadow-2xl' : 'flex-[1] hover:flex-[1.2] opacity-80 hover:opacity-100'}
            `}
          >
            {/* Imagen de fondo */}
            <Image
              src={bgImage}
              alt={valor.imagen?.alternativeText || valor.titulo}
              fill
              sizes={isActive ? "(max-width: 1024px) 100vw, 60vw" : "(max-width: 1024px) 30vw, 15vw"}
              className={`object-cover transition-transform duration-1000 ${isActive ? 'scale-100' : 'scale-[1.15] grayscale-[30%]'}`}
            />

            {/* Gradiente oscuro para asegurar que el texto sea legible */}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 transition-opacity duration-700 ${isActive ? 'opacity-90' : 'opacity-70'}`}></div>

            {/* Contenido Expandido */}
            <div
              className={`
                absolute inset-0 p-6 md:p-10 flex flex-col justify-end
                transition-all duration-500 delay-100
                ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}
              `}
            >
              <span className="text-4xl md:text-6xl font-serif font-light text-white/90 mb-3 md:mb-4">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <h3 className="text-2xl md:text-4xl font-serif font-bold text-white mb-3 md:mb-4 drop-shadow-md">
                {valor.titulo}
              </h3>
              <p className="text-sm md:text-lg text-zinc-200 leading-relaxed max-w-xl drop-shadow-md">
                {valor.descripcion}
              </p>
            </div>

            {/* Título Colapsado (Vertical en desktop, Horizontal en móvil) */}
            <div
              className={`
                absolute inset-0 flex items-center justify-center sm:items-end sm:pb-12
                transition-opacity duration-300
                ${isActive ? 'opacity-0 pointer-events-none' : 'opacity-100 delay-300'}
              `}
            >
              <h3
                className="text-xl lg:text-2xl font-serif font-medium text-white tracking-widest hidden sm:block whitespace-nowrap drop-shadow-xl"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                {valor.titulo}
              </h3>
              <h3 className="text-lg font-serif font-medium text-white tracking-widest sm:hidden drop-shadow-xl text-center px-4">
                {valor.titulo}
              </h3>
            </div>
          </div>
        );
      })}
    </div>
  );
}
