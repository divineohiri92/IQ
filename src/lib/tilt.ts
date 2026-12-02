import type { PointerEvent as ReactPointerEvent } from "react";

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type TiltElement = HTMLElement;

/**
 * Pointer-tracking 3D tilt. Writes straight to the node's style so dragging
 * the cursor around never re-renders React. Also exposes --mx / --my for the
 * follow-the-cursor glow in CSS.
 */
export function tiltHandlers(max = 7) {
  return {
    onPointerMove: (event: ReactPointerEvent<TiltElement>) => {
      if (reduceMotion()) return;
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      el.style.setProperty("--mx", `${(px * 100).toFixed(2)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(2)}%`);
      el.style.transform =
        `perspective(900px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) ` +
        `rotateY(${((px - 0.5) * max).toFixed(2)}deg) translateY(-4px)`;
    },
    onPointerLeave: (event: ReactPointerEvent<TiltElement>) => {
      const el = event.currentTarget;
      el.style.transform = "";
      el.style.setProperty("--mx", "50%");
      el.style.setProperty("--my", "50%");
    },
  };
}
