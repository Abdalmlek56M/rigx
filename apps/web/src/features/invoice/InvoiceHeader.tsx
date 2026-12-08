import { Logo } from "@/components/ui/Logo";

/** The faint store name tilted across the invoice's background (the "background logo" setting). In print it sits on the first page. */
export function InvoiceBackgroundMark({ storeName }: { storeName: string }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 flex select-none items-center justify-center overflow-hidden print:bottom-auto print:h-[270mm]">
      <span dir="ltr" className="-rotate-[28deg] whitespace-nowrap text-[96px] font-bold uppercase tracking-widest text-ink opacity-[0.035] [print-color-adjust:exact]">{storeName}</span>
    </span>
  );
}

/** The graphite band at the top of the invoice, closed by an orange rule: logo + store name, document title, kind badge, and optional invoice number. */
export function InvoiceHeader({
  storeName,
  title,
  kindLabel,
  invoiceNumber
}: {
  storeName: string;
  title: string;
  kindLabel?: string | null;
  invoiceNumber?: string | null;
}) {
  return (
    <header className="flex items-center justify-between gap-6 border-b-4 border-orange bg-carbon px-8 py-6 text-on-carbon [print-color-adjust:exact]">
      <div className="flex min-w-0 flex-col gap-1.5">
        <Logo width={156} />
        <span className="text-xs font-medium tracking-wide opacity-80">{storeName}</span>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5 text-end">
        <div className="flex items-center gap-2.5">
          {kindLabel ? (
            <span className="rounded-md border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-on-carbon [print-color-adjust:exact]">
              {kindLabel}
            </span>
          ) : null}
          <span className="text-[28px] font-bold leading-tight tracking-tight">{title}</span>
        </div>
        {invoiceNumber ? (
          <span dir="ltr" className="rounded-md bg-orange px-2.5 py-0.5 font-mono text-xs font-bold text-on-orange [print-color-adjust:exact]">
            #{invoiceNumber}
          </span>
        ) : null}
      </div>
    </header>
  );
}
