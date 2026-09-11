// @spec-anchor: funcionales/institucional
//
// Estado vacío genérico para secciones cuyo contenido viene del CMS y todavía
// no está disponible (Strapi caído, o el content type aún no existe — ver
// specs/03-cms/content-types.md). No reemplaza al contenido real con texto
// inventado: solo informa que está pendiente.

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div
      role="status"
      className="rounded-lg border border-dashed border-border bg-muted/30 px-6 py-10 text-center"
    >
      <p className="font-medium text-foreground">{title}</p>
      {description ? (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
