import { useEffect, useState } from "react";
import type { ReactNode } from "react";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  suffix?: ReactNode;
  prefix?: ReactNode;
}

/** Count-up on mount. Respects reduced-motion by snapping straight to the value. */
export function AnimatedNumber({ value, duration = 1100, suffix, prefix }: AnimatedNumberProps) {
  const [shown, setShown] = useState(() => {
    if (typeof window === "undefined") return value;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? value : 0;
  });

  useEffect(() => {
    // State already initialises to `value` when motion is reduced, so nothing to animate.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      // rAF can hand back a timestamp from before `start`, which would make t
      // negative and briefly flash values like "-22". Clamp to the 0–1 range.
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(eased * value));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <>
      {prefix}
      {shown}
      {suffix}
    </>
  );
}
