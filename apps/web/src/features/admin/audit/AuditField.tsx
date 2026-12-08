/** One framed label/value tile in an audit detail; nothing when the value is empty. */
export function AuditField({ label, value, mono = false }: { label: string; value: string | null; mono?: boolean }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-1 rounded-control border border-line/80 bg-paper/75 px-3.5 py-2.5">
      <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
      <dd dir={mono ? "ltr" : "auto"} className={`m-0 text-sm font-bold text-ink ${mono ? "font-mono text-[13px]" : ""} [overflow-wrap:anywhere]`}>
        {value}
      </dd>
    </div>
  );
}
