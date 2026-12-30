import { HOME_FAQ } from "@/app/lib/home-content";

/**
 * Visible homepage FAQ. Native <details> keeps answers on the page without
 * client JavaScript, so Safari does not need extra API fallbacks here.
 */
export function HomeFaq() {
  return (
    <section className="border-y border-brand-line bg-brand-mist/40 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-blue">
          {HOME_FAQ.kicker}
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-ink sm:text-4xl">
          {HOME_FAQ.heading}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-brand-ink/75">
          {HOME_FAQ.intro}
        </p>
        <div className="mt-10 space-y-3">
          {HOME_FAQ.items.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-brand-line bg-white px-5 py-4 shadow-sm"
            >
              <summary className="cursor-pointer list-none text-base font-bold text-brand-navy marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-start justify-between gap-4">
                  {item.question}
                  <span
                    aria-hidden
                    className="mt-0.5 text-brand-blue transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-brand-ink/80 sm:text-base">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
