"use client";
// @spec-anchor: funcionales/redes-sociales
import { InstagramIcon } from "@/components/icons/instagram-icon";
import { SocialLink } from "./social-link";

const INSTAGRAM_POSTS = [
  {
    url: "https://www.instagram.com/p/Dce9Q2SN8f1",
    title: "Genética que marca la diferencia",
    description: "En Hacienda Sophia nos dedicamos a seleccionar los mejores ejemplares para garantizar una descendencia superior. Nuestro compromiso con la excelencia se refleja en cada uno de nuestros animales."
  },
];

export function InstagramFeed({ profileUrl }: { profileUrl?: string }) {
  return (
    <div className="space-y-16 py-8">
      <div className="flex flex-col gap-16 md:gap-24">
        {INSTAGRAM_POSTS.map((post, i) => {
          const isImageLeft = i % 2 === 0;

          return (
            <div
              key={post.url}
              className={`flex flex-col gap-8 md:gap-12 lg:gap-20 items-center ${isImageLeft ? "md:flex-row" : "md:flex-row-reverse"
                }`}
            >
              {/* Contenedor del video */}
              <div className="w-full md:w-1/2 flex justify-center">
                <div className="w-full max-w-[400px] overflow-hidden rounded-2xl border border-border/50 bg-white shadow-xl shadow-black/5 ring-1 ring-black/5">
                  <iframe
                    src={`${post.url}/embed`}
                    title={`Publicación de Instagram: ${post.title}`}
                    loading="lazy"
                    className="w-full min-h-[550px] border-none overflow-hidden bg-white"
                    allowFullScreen={true}
                    scrolling="no"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  />
                </div>
              </div>

              {/* Contenedor del texto/comentario */}
              <div className={`w-full md:w-1/2 space-y-4 md:space-y-6 text-center ${isImageLeft ? "md:text-left" : "md:text-right"
                }`}>
                <h3 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground">
                  {post.title}
                </h3>
                <p className="text-lg leading-relaxed text-muted-foreground md:max-w-[90%]">
                  {post.description}
                </p>

                <div className={`pt-4 flex justify-center ${isImageLeft ? "md:justify-start" : "md:justify-end"
                  }`}>
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary font-medium hover:underline underline-offset-4"
                  >
                    Ver publicación original <span aria-hidden="true">&rarr;</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {profileUrl && (
        <div className="flex justify-center pt-8 border-t border-border/40 mt-12">
          <SocialLink
            href={profileUrl}
            platform="instagram"
            label="Ver perfil de Instagram"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-8 py-4 text-base font-medium shadow-sm transition-all hover:bg-muted hover:scale-105"
          >
            <InstagramIcon className="size-5" />
            Descubre más en nuestro Instagram
          </SocialLink>
        </div>
      )}
    </div>
  );
}
