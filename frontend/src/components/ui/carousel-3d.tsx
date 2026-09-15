"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { IconArrowNarrowLeft, IconArrowNarrowRight } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export interface Carousel3DItem {
  id: string;
  title: string;
  description: string;
  image: string;
  href?: string;
  actionText?: string;
}

interface Carousel3DProps {
  items: Carousel3DItem[];
  className?: string;
}

export function Carousel3D({ items, className }: Carousel3DProps) {
  const [active, setActive] = useState(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Patrón estándar de detección de cliente para evitar mismatch de
    // hidratación (preexistente, fuera de alcance de la auditoría de
    // seguridad).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsClient(true);
  }, []);

  const handleNext = () => {
    setActive((prev) => (prev + 1) % items.length);
  };

  const handlePrev = () => {
    setActive((prev) => (prev - 1 + items.length) % items.length);
  };

  const isActive = (index: number) => index === active;

  if (!isClient) return <div className={cn("min-h-[500px]", className)} />;

  return (
    <div className={cn("relative w-full overflow-hidden py-12", className)}>
      <div 
        className="relative mx-auto h-[400px] w-full max-w-5xl"
        style={{ perspective: "1000px" }}
      >
        <div className="absolute inset-0 flex items-center justify-center [transform-style:preserve-3d]">
          {items.map((item, i) => {
            // Determine relative position
            let offset = i - active;
            // Handle wrap around for smooth infinite feel if desired
            if (offset > items.length / 2) offset -= items.length;
            if (offset < -items.length / 2) offset += items.length;

            const isCenter = offset === 0;
            const direction = Math.sign(offset);
            const absOffset = Math.abs(offset);
            
            // Limit how many cards are visible
            if (absOffset > 2) return null;

            return (
              <div
                key={item.id}
                onClick={() => {
                  if (!isCenter) setActive(i);
                }}
                className={cn(
                  "absolute top-0 flex h-full w-[280px] sm:w-[350px] md:w-[400px] flex-col overflow-hidden rounded-3xl bg-background shadow-2xl transition-all duration-500 ease-out cursor-pointer",
                  !isCenter && "cursor-pointer hover:scale-[1.02]",
                )}
                style={{
                  transform: `
                    translateX(${offset * 40}%)
                    translateZ(${isCenter ? "100px" : `${-absOffset * 150}px`})
                    rotateY(${-offset * 15}deg)
                  `,
                  zIndex: items.length - absOffset,
                  opacity: 1 - absOffset * 0.2,
                }}
              >
                <div className="relative h-2/3 w-full overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
                <div className="flex h-1/3 flex-col justify-between p-6 bg-card">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-foreground line-clamp-1">{item.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                  </div>
                  {isCenter && item.href && (
                    <a
                      href={item.href}
                      className="mt-4 inline-flex items-center text-sm font-semibold text-primary hover:underline"
                    >
                      {item.actionText || "Descubrir más"}
                      <IconArrowNarrowRight className="ml-2 h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-4">
        <button
          onClick={handlePrev}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-all hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
          aria-label="Anterior experiencia"
        >
          <IconArrowNarrowLeft className="h-6 w-6 text-foreground" />
        </button>
        <button
          onClick={handleNext}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-all hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
          aria-label="Siguiente experiencia"
        >
          <IconArrowNarrowRight className="h-6 w-6 text-foreground" />
        </button>
      </div>
    </div>
  );
}
