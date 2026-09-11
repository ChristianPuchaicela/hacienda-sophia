"use client";
// @spec-anchor: funcionales/redes-sociales
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { InstagramIcon } from "@/components/icons/instagram-icon";
import { SocialLink } from "./social-link";

const EMBED_SRC = process.env.NEXT_PUBLIC_INSTAGRAM_FEED_EMBED_URL;
const LOAD_TIMEOUT_MS = 8000;

/**
 * Feed embebido de Instagram para Home (RF-006). Usa un widget externo
 * configurable vía `NEXT_PUBLIC_INSTAGRAM_FEED_EMBED_URL` (ej. SnapWidget /
 * LightWidget / Elfsight): la API oficial de Instagram (Graph API) no deja
 * listar publicaciones de un perfil sin un token de cuenta de negocio, que
 * este proyecto todavía no tiene — es una decisión/credencial pendiente, no
 * algo que se pueda simular acá.
 *
 * Si el feed no está configurado, tarda demasiado o falla al cargar, se
 * muestra un enlace de respaldo al perfil — tal como pide el criterio de
 * aceptación de este spec ("si el feed falla, la página no se rompe").
 */
export function InstagramFeed({ profileUrl }: { profileUrl?: string }) {
  const [failed, setFailed] = useState(!EMBED_SRC);

  useEffect(() => {
    if (!EMBED_SRC) return;
    const timeout = setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, []);

  if (EMBED_SRC && !failed) {
    return (
      <div className="overflow-hidden rounded-lg border border-border">
        <iframe
          src={EMBED_SRC}
          title="Feed de Instagram de Hacienda Sophia"
          loading="lazy"
          onLoad={() => setFailed(false)}
          onError={() => setFailed(true)}
          className="h-[420px] w-full"
        />
      </div>
    );
  }

  if (!profileUrl) {
    return (
      <EmptyState
        title="El feed de Instagram no está disponible todavía"
        description="El feed y el enlace al perfil se publicarán desde el panel de contenido."
      />
    );
  }

  return (
    <div className="rounded-lg border border-dashed border-border bg-muted/30 px-6 py-10 text-center">
      <p className="font-medium text-foreground">El feed no está disponible por el momento</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Mientras tanto, visita nuestro perfil directamente.
      </p>
      <SocialLink
        href={profileUrl}
        platform="instagram"
        label="Ver perfil de Instagram"
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <InstagramIcon className="size-4" />
        Ver perfil en Instagram
      </SocialLink>
    </div>
  );
}
