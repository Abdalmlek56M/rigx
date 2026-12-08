import type { ReactNode } from "react";

export interface Fact {
  label: string;
  value: string | null | undefined;
  /** Numbers, e-mails and codes read left-to-right inside the Arabic page. */
  ltr?: boolean;
}

/** One framed block of the invoice's head (store, customer or invoice metadata): titled strip with orange accent bar over structured key-value lines. */
export function InvoiceBlock({ title, name, facts }: { title: string; name?: ReactNode; facts: Fact[] }) {
  return (
    <section className="flex break-inside-avoid flex-col overflow-hidden rounded-control border border-line bg-surface">
      <h2 className="m-0 border-b border-line border-s-[3px] border-s-orange bg-paper px-3 py-2 text-xs font-bold uppercase tracking-wide [print-color-adjust:exact]">
        {title}
      </h2>
      <div className="flex flex-col gap-1.5 px-3.5 py-2.5">
        {name ? <b dir="auto" className="text-sm text-ink [unicode-bidi:isolate]">{name}</b> : null}
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
          {facts.filter((fact) => fact.value).map((fact) => (
            <div key={fact.label} className="contents">
              <dt className="whitespace-nowrap text-ink-muted">{fact.label}</dt>
              <dd className="m-0 min-w-0 text-start font-bold text-ink [overflow-wrap:anywhere]">
                <span dir={fact.ltr ? "ltr" : "auto"} className={fact.ltr ? "font-mono [unicode-bidi:isolate]" : "[unicode-bidi:isolate]"}>{fact.value}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
