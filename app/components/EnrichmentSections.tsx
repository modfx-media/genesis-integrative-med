import { enrichmentSections } from "@/app/lib/enrichment-2026-12/sections";

/**
 * Renders the December 2026 enrichment sections for a route, using the same
 * typography as the existing page sections. Renders nothing for routes
 * without enrichment.
 */
export default function EnrichmentSections({ path }: { path: string }) {
  const sections = enrichmentSections[path];
  if (!sections || sections.length === 0) return null;
  return (
    <div data-enrichment="2026-12">
      {sections.map((section) => (
        <section key={section.heading} className="bg-white pb-16 sm:pb-20">
          <div className="mx-auto max-w-3xl px-6">
            <h2 className="text-3xl font-bold tracking-tight text-brand-ink sm:text-4xl">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, i) => (
              <p
                key={i}
                className="mt-5 text-base leading-relaxed text-brand-ink/75 sm:text-lg"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
