"use client";

import { useCallback, useEffect, useMemo, useRef, type PointerEvent } from "react";
import { tiltFromDrag, tiltFromPointer } from "./tilt";

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * A light turn of the case drawing: follows a mouse over it, or a sideways finger drag on a phone,
 * and eases back when the pointer leaves or lifts. Writes `--tilt` in an animation frame without re-rendering.
 */
export function useTilt<T extends HTMLElement>() {
  const targetRef = useRef<T | null>(null);
  const frame = useRef(0);
  const drag = useRef<{ x: number; tilt: number } | null>(null);
  const current = useRef(0);

  const apply = useCallback((element: T, value: number, moving: boolean) => {
    targetRef.current = element;
    current.current = value;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const node = targetRef.current;
      if (!node) return;
      node.style.setProperty("--tilt", String(value));
      node.dataset.moving = moving ? "true" : "false";
    });
  }, []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return useMemo(() => {
    const still = () => window.matchMedia(REDUCED).matches;
    return {
      onPointerDown(event: PointerEvent<T>) {
        targetRef.current = event.currentTarget;
        if (event.pointerType !== "mouse" && !still()) drag.current = { x: event.clientX, tilt: current.current };
      },
      onPointerMove(event: PointerEvent<T>) {
        if (still()) return;
        const element = event.currentTarget;
        const box = element.getBoundingClientRect();
        if (event.pointerType === "mouse") apply(element, tiltFromPointer(event.clientX, box.left, box.width), true);
        else if (drag.current) apply(element, tiltFromDrag(drag.current.tilt, event.clientX - drag.current.x, box.width), true);
      },
      onPointerLeave(event: PointerEvent<T>) {
        drag.current = null;
        apply(event.currentTarget, 0, false);
      },
      onPointerUp(event: PointerEvent<T>) {
        if (event.pointerType === "mouse") return;
        drag.current = null;
        apply(event.currentTarget, 0, false);
      },
      onPointerCancel(event: PointerEvent<T>) {
        drag.current = null;
        apply(event.currentTarget, 0, false);
      }
    };
  }, [apply]);
}
