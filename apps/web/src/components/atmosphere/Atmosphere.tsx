"use client";

import dynamic from "next/dynamic";
import { useTheme } from "@/components/layout/use-theme";

const CircuitCanvas = dynamic(() => import("./CircuitCanvas"), { ssr: false });

/**
 * Interactive printed-circuit board canvas for hero and page headers in both Light and Dark themes
 * (subtle slate/orange traces in Light, luminous graphite/orange traces in Dark; static on reduced motion).
 */
export function Atmosphere({ cover = false }: { cover?: boolean }) {
  const theme = useTheme();
  return (
    <div aria-hidden="true" className={cover ? "ambient ambient-cover" : "ambient"}>
      <CircuitCanvas key={theme} />
    </div>
  );
}
