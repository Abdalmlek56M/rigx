"use client";

import { useEffect, useRef, useState } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * A number that counts to `target` over `duration` ms (easing out) instead of jumping, for the live readings of the builder's stage. It
 * jumps straight there under reduced motion.
 */
export function useCountUp(target: number, duration = 650): number {
  const [value, setValue] = useState(target);
  const shown = useRef(target);

  useEffect(() => {
    const origin = shown.current;
    if (origin === target) return;
    const instant = window.matchMedia(REDUCED).matches;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = instant ? 1 : Math.min(1, (now - start) / duration);
      const next = Math.round(origin + (target - origin) * (1 - (1 - progress) ** 3));
      shown.current = next;
      setValue(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}
