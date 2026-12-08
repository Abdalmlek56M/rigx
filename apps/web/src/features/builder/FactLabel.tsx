import type { ComponentType } from "react";

/** The start of a row in the build's facts: a small orange icon tile, then the label. */
export function FactLabel({ icon: Icon, children }: { icon: ComponentType<{ size?: number }>; children: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5 text-ink">
      <span aria-hidden="true" className="icon-tile size-8 rounded-[10px]">
        <Icon size={16} />
      </span>
      <span className="whitespace-nowrap font-semibold">{children}</span>
    </span>
  );
}
