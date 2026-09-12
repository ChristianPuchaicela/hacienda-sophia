// lucide-react no incluye el glifo de marca de X/Twitter — SVG propio, igual
// que el resto de iconos de redes sociales de este proyecto.

export function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-7.66l-5.21-6.82-5.96 6.82H.68l7.73-8.84L.25 2.25h7.85l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" />
    </svg>
  );
}
