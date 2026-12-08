"use client";

import { useLayoutEffect, useRef } from "react";

const DURATION_MS = 900;

/**
 * A figure ("6,940 ج.م", "120 يومًا") that counts up from zero the first time it scrolls into view. The server markup already holds
 * the final text (no layout shift); it plays once per mount, and people who asked for less motion keep the final figure.
 */
export function CountUp({ value, format }: { value: number; format: (value: number) => string }) {
  const element = useRef<HTMLSpanElement>(null);
  const played = useRef(false);

  useLayoutEffect(() => {
    const text = element.current?.firstChild;
    if (!(text instanceof Text)) return;
    const show = (current: number) => { text.data = format(current); };
    if (played.current || value <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(value);
      return;
    }

    let frame = 0;
    const run = () => {
      played.current = true;
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / DURATION_MS);
        show(progress < 1 ? Math.round(value * (1 - (1 - progress) ** 3)) : value);
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    show(0);
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        run();
      }
    });
    observer.observe(text.parentElement as Element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      show(value);
    };
  }, [value, format]);

  return <span ref={element}>{format(value)}</span>;
}
