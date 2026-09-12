import Image from "next/image";
import { Star } from "lucide-react";
import type { Testimonio } from "@/lib/cms/testimonio";

export function TestimoniosGrid({ testimonios }: { testimonios?: Testimonio[] }) {
  if (!testimonios || testimonios.length === 0) {
    return null;
  }

  return (
    <ul className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
      {testimonios.map((testimonio) => {
        // Calculate stars (default to 5 if not provided)
        const rating = testimonio.calificacion ?? 5;
        const validRating = Math.max(1, Math.min(5, rating));
        const stars = Array.from({ length: 5 }).map((_, i) => i < validRating);

        return (
          <li
            key={testimonio.id}
            className="break-inside-avoid flex flex-col rounded-3xl bg-background border border-border/50 p-8 shadow-xl transition-transform hover:-translate-y-1 duration-500"
          >
            <div className="flex text-yellow-500 mb-6 gap-1">
              {stars.map((filled, index) => (
                <Star
                  key={index}
                  className={`h-5 w-5 ${filled ? "fill-current" : "text-zinc-800"}`}
                />
              ))}
            </div>

            <blockquote className="mb-8 text-lg font-light leading-relaxed text-foreground/90">
              &ldquo;{testimonio.texto}&rdquo;
            </blockquote>

            <div className="flex items-center gap-4 mt-auto pt-4 border-t border-border/50">
              {testimonio.foto ? (
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-background shadow-sm">
                  <Image
                    src={testimonio.foto.url}
                    alt={testimonio.nombre_cliente}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-serif text-xl">
                  {testimonio.nombre_cliente.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="font-semibold text-foreground">{testimonio.nombre_cliente}</h3>
                <p className="text-sm text-muted-foreground uppercase tracking-widest mt-0.5">Visitante</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
