// @spec-anchor: funcionales/redes-sociales
//
// lucide-react no incluye el glifo de marca de TikTok — SVG propio, igual
// que WhatsAppIcon/InstagramIcon.

export function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.5 2h-3.2v13.6c0 1.36-1.1 2.47-2.47 2.47a2.47 2.47 0 0 1-2.47-2.47 2.47 2.47 0 0 1 2.47-2.47c.28 0 .55.05.8.13V9.94a5.69 5.69 0 0 0-.8-.06A5.67 5.67 0 0 0 5.16 15.55 5.67 5.67 0 0 0 10.83 21.2a5.67 5.67 0 0 0 5.67-5.65V8.66a8.18 8.18 0 0 0 4.5 1.35V6.8a4.84 4.84 0 0 1-4.5-4.8z" />
    </svg>
  );
}
