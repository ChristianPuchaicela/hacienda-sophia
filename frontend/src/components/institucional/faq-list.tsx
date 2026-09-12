import { EmptyState } from "@/components/ui/empty-state";
import { RichText } from "@/components/ui/rich-text";
import type { Faq } from "@/lib/cms/faq";

export function FaqList({ faqs }: { faqs?: Faq[] }) {
  if (!faqs || faqs.length === 0) {
    return (
      <EmptyState
        title="No hay preguntas frecuentes por el momento"
        description="Las FAQ se administran desde el panel de contenido (CMS)."
      />
    );
  }

  return (
    <div className="space-y-4">
      {faqs.map((faq) => (
        <details
          key={faq.id}
          className="group rounded-lg border border-border bg-card text-card-foreground p-6 [&_summary::-webkit-details-marker]:hidden"
        >
          <summary className="flex cursor-pointer items-center justify-between font-medium">
            <h3 className="text-lg">{faq.pregunta}</h3>
            <span className="ml-6 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-background transition-transform duration-200 group-open:rotate-180">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </summary>
          <div className="mt-4 border-t border-border pt-4 text-muted-foreground">
            <RichText text={faq.respuesta} />
          </div>
        </details>
      ))}
    </div>
  );
}
