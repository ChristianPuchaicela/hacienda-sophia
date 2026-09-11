"use client";
// @spec-anchor: funcionales/redes-sociales
import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics/track";

/** Enlace a un perfil social que dispara `social_click` (GA4) al hacer clic
 * — RF-006: "Cada clic en un enlace social dispara el evento `social_click`". */
export function SocialLink({
  href,
  platform,
  label,
  className,
  children,
}: {
  href: string;
  platform: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={className}
      onClick={() => trackEvent("social_click", { platform })}
    >
      {children}
    </a>
  );
}
