import { Link } from "@/i18n/navigation";

export interface BreadcrumbItem {
  label: string;
  /** Omit on the last item (the current page). */
  href?: string;
}

/**
 * The page path, from the home page down to this one: links as soft pills and the current page as a raised pill.
 * `currentDir` sets the last pill's direction when it is a code or a Latin model name.
 */
export function Breadcrumb({ items, label, currentDir, className = "" }: { items: readonly BreadcrumbItem[]; label?: string; currentDir?: "ltr" | "rtl" | "auto"; className?: string }) {
  if (items.length === 0) return null;
  return (
    <nav aria-label={label} className={`text-[13px] text-ink-muted ${className}`}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-x-1.5 gap-y-1 p-0">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
            {index > 0 ? <span aria-hidden="true" className="text-muted/70">/</span> : null}
            {item.href ? (
              <Link href={item.href} className="rounded-full px-2 py-0.5 transition-colors hover:bg-sunken hover:text-ink">{item.label}</Link>
            ) : (
              <span aria-current="page" dir={currentDir} className="truncate rounded-full bg-surface px-2.5 py-0.5 font-medium text-ink ring-1 ring-line">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
