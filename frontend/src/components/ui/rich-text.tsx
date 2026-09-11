/** Renderiza un campo `richtext` clásico de Strapi (markdown-string) como
 * párrafos, separando por línea en blanco. Extraído de
 * `historia-section.tsx` (funcionales/institucional) porque
 * funcionales/catalogo-genetica necesita el mismo render para
 * `palmares`/`genealogia` — no es texto propio de ningún spec, es el mismo
 * formato de campo reutilizado en varios content types. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className={className ?? "space-y-4 text-base leading-relaxed text-foreground"}>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}
