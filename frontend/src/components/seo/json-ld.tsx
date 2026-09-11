// @spec-anchor: funcionales/seo-tecnico

/** Imprime un objeto JSON-LD ya armado (ver frontend/src/lib/seo/json-ld.ts)
 * como `<script type="application/ld+json">`. Los datos siempre los
 * construye nuestro propio código a partir de contenido del CMS — nunca
 * texto libre de un usuario — por eso `dangerouslySetInnerHTML` acá es
 * seguro. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
