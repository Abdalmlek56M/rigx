/** The small orange count on a header control (cart, notifications); the exact count belongs in the control's label. */
export function CountBadge({ children, className = "" }: { children: string | number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`badge-pop absolute -top-0.5 end-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-flame px-1.5 text-[11px] font-bold leading-none text-white shadow-[0_4px_10px_-4px_var(--orange-glow)] ring-2 ring-surface ${className}`}
    >
      {children}
    </span>
  );
}
