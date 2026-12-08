import type { ReactNode } from "react";

/** A dashboard panel: a sunken head band (title, optional action), the content, and an optional footnote at the bottom. */
export function Panel({ title, action, note, children }: { title: ReactNode; action?: ReactNode; note?: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line bg-sunken/60 px-4 py-3 md:px-5">
        <h2 className="m-0 type-section-title">{title}</h2>
        {action}
      </div>
      <div className="flex flex-1 flex-col gap-3.5 p-4 md:p-5">
        {children}
        {note ? <p className="m-0 mt-auto text-xs text-ink-muted">{note}</p> : null}
      </div>
    </section>
  );
}

/** A small table inside a panel; scrolls sideways on phones. */
export function PanelTable({ headers, children }: { headers: readonly string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full border-collapse text-sm">
        <thead className="text-[13px] text-ink-muted">
          <tr>{headers.map((header, index) => <th key={index} scope="col" className="whitespace-nowrap px-2 py-2 text-start font-bold">{header}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Empty({ message }: { message: string }) {
  return <p className="m-0 py-4 text-center text-sm text-ink-muted">{message}</p>;
}
