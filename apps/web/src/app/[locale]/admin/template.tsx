import type { ReactNode } from "react";

/**
 * Re-mounts on every admin navigation, so each page's blocks rise in one after another (`.page-in`, off with reduced motion).
 * It keeps the shell's column and 20 px rhythm, since the page's blocks now sit inside it.
 */
export default function AdminTemplate({ children }: { children: ReactNode }) {
  return <div className="page-in flex min-w-0 flex-1 flex-col gap-5">{children}</div>;
}
