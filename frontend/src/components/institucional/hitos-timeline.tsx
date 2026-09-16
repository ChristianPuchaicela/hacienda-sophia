"use client";

import { EmptyState } from "@/components/ui/empty-state";
import type { InstitucionalHito } from "@/lib/cms/types";
import { LazyMotion, domAnimation, m } from "framer-motion";
import { Clock, BarChart2, Mail, Settings, MessageCircle, MapPin } from "lucide-react";

export function HitosTimeline({ hitos }: { hitos?: InstitucionalHito[] }) {
  if (!hitos || hitos.length === 0) {
    return (
      <EmptyState
        title="Los hitos de la hacienda se están documentando"
        description="Estamos trabajando en esto. Vuelve pronto."
      />
    );
  }

  const ordenados = [...hitos].sort((a, b) => a.anio - b.anio);

  const colors = [
    { text: "text-rose-500", border: "border-rose-500", bg: "bg-rose-500" },
    { text: "text-amber-500", border: "border-amber-500", bg: "bg-amber-500" },
    { text: "text-green-500", border: "border-green-500", bg: "bg-green-500" },
    { text: "text-teal-500", border: "border-teal-500", bg: "bg-teal-500" },
    { text: "text-blue-500", border: "border-blue-500", bg: "bg-blue-500" },
    { text: "text-violet-500", border: "border-violet-500", bg: "bg-violet-500" },
  ];

  const icons = [Clock, BarChart2, Mail, Settings, MessageCircle, MapPin];

  return (
    <LazyMotion features={domAnimation}>
    <div className="relative w-full max-w-5xl mx-auto py-12 md:py-20 flex flex-col">
      {ordenados.map((hito, idx) => {
        const isEven = idx % 2 === 0;
        const color = colors[idx % colors.length];
        const Icon = icons[idx % icons.length];

        return (
          <m.div
            key={hito.id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className={`relative flex items-center w-full group flex-col md:flex-row ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'} min-h-[250px]`}
          >
            
            {/* Segmento de la Línea Vertical */}
            <div className={`absolute left-6 md:left-1/2 top-0 bottom-0 w-2.5 md:-ml-[5px] ${color.bg} z-0 ${idx === 0 ? 'rounded-t-full' : ''} ${idx === hitos.length - 1 ? 'rounded-b-full' : ''}`}></div>

            {/* Lado del Icono (Solo visible en Desktop) */}
            <div className={`hidden md:flex w-1/2 items-center justify-center z-20 relative`}>
              <div className={`size-32 rounded-full border-[8px] bg-white dark:bg-zinc-950 flex items-center justify-center shadow-xl ${color.border} group-hover:scale-110 transition-transform duration-500`}>
                <Icon className={`size-12 ${color.text}`} strokeWidth={2} />
              </div>
            </div>

            {/* Lado del Texto */}
            <div className={`w-full md:w-1/2 pl-16 pr-4 md:px-0 py-8 relative z-20 ${isEven ? 'md:pl-20 md:pr-8 md:text-left' : 'md:pr-20 md:pl-8 md:text-right'}`}>
              <h3 className={`text-5xl md:text-6xl font-sans font-black ${color.text} mb-3 tracking-tighter`}>
                {hito.anio}
              </h3>
              <h4 className="font-bold text-foreground text-2xl mb-3">{hito.titulo}</h4>
              <p className="text-muted-foreground leading-relaxed text-lg font-light">
                {hito.descripcion}
              </p>
            </div>

            {/* Conector Horizontal (Desktop) */}
            <div 
              className={`hidden md:block absolute top-1/2 -translate-y-1/2 h-2.5 ${color.bg} z-10 transition-all duration-700`}
              style={{
                left: isEven ? '25%' : '50%',
                right: isEven ? '50%' : '25%'
              }}
            ></div>

            {/* Punto Central sobre la línea de tiempo */}
            <div className={`absolute left-6 md:left-1/2 top-16 md:top-1/2 -translate-y-1/2 -translate-x-1/2 size-7 rounded-full border-[6px] bg-white dark:bg-zinc-950 z-30 shadow-md ${color.border}`}></div>

          </m.div>
        );
      })}
    </div>
    </LazyMotion>
  );
}
