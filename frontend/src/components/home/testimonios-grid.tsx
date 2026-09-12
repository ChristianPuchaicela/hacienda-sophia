import Image from "next/image";
import { Star } from "lucide-react";
import type { Testimonio } from "@/lib/cms/testimonio";

export function TestimoniosGrid({ testimonios }: { testimonios?: Testimonio[] }) {
  if (!testimonios || testimonios.length === 0) {
    return null;
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {testimonios.map((testimonio) => {
        // Calculate stars (default to 5 if not provided)
        const rating = testimonio.calificacion ?? 5;
        const validRating = Math.max(1, Math.min(5, rating));
        const stars = Array.from({ length: 5 }).map((_, i) => i < validRating);

        return (
          <li key={testimonio.id} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              {testimonio.foto ? (
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-border">
                  <Image
                    src={testimonio.foto.url}
                    alt={testimonio.nombre_cliente}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                  {testimonio.nombre_cliente.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="font-semibold text-card-foreground">{testimonio.nombre_cliente}</h3>
                <div className="flex text-yellow-500 mt-1">
                  {stars.map((filled, index) => (
                    <Star
                      key={index}
                      className={`h-4 w-4 ${filled ? "fill-current" : "text-muted-foreground opacity-30"}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <blockquote className="mt-2 text-muted-foreground italic">
              "{testimonio.texto}"
            </blockquote>
          </li>
        );
      })}
    </ul>
  );
}
