"use client";

import { useEffect, useRef } from "react";

interface ProximityTextProps {
  text: string;
  className?: string;
  /** px radius within which letters gain weight */
  maxDistance?: number;
  minWeight?: number;
  maxWeight?: number;
  /**
   * How long letters take to catch up, as in React Bits' VariableProximity (0.2 there).
   * Each frame closes 1 − e^(−Δt / (smoothing · 400ms)) of the gap: ~80ms time constant.
   */
  smoothing?: number;
}

/**
 * Letters thicken near the pointer while it's over the text. Weights are eased toward
 * their targets in one requestAnimationFrame loop, so motion stays continuous: no CSS
 * transition restarting on every mousemove, and letters glide back on leave.
 */
const ProximityText = ({
  text,
  className = "",
  maxDistance = 200,
  minWeight = 100,
  maxWeight = 900,
  smoothing = 0.2,
}: ProximityTextProps) => {
  const letterRefs = useRef<HTMLSpanElement[]>([]);
  const hoverRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scheduleRef = useRef<() => void>(() => {});

  useEffect(() => {
    const letters = letterRefs.current;
    const levels: number[] = letters.map(() => 0);
    const written: string[] = [];
    let frame = 0;
    let lastTime = 0;

    const tick = (now: number) => {
      frame = 0;
      const delta = lastTime ? Math.min(now - lastTime, 64) : 16;
      lastTime = now;
      const ease = smoothing > 0 ? 1 - Math.exp(-delta / (smoothing * 400)) : 1;
      const { x, y } = pointerRef.current;
      let settling = false;

      letters.forEach((el, i) => {
        if (!el) return;
        let target = 0;
        if (hoverRef.current) {
          const r = el.getBoundingClientRect();
          const distance = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
          target = Math.max(0, 1 - distance / maxDistance);
        }
        let next = levels[i] + (target - levels[i]) * ease;
        if (Math.abs(target - next) < 0.002) next = target;
        else settling = true;
        levels[i] = next;

        const weight = (minWeight + (maxWeight - minWeight) * next).toFixed(1);
        if (written[i] !== weight) {
          written[i] = weight;
          el.style.fontWeight = weight;
        }
      });

      if (settling) frame = requestAnimationFrame(tick);
      else lastTime = 0;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    scheduleRef.current = schedule;

    const onMove = (e: MouseEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
      if (hoverRef.current) schedule();
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", schedule, { capture: true });
    };
  }, [text, maxDistance, minWeight, maxWeight, smoothing]);

  return (
    <span
      onMouseEnter={(e) => {
        hoverRef.current = true;
        pointerRef.current = { x: e.clientX, y: e.clientY };
        scheduleRef.current();
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
        scheduleRef.current();
      }}
      className={`inline-flex cursor-default ${className}`}
    >
      {text.split("").map((letter, i) => (
        <span
          ref={(el) => {
            if (el) letterRefs.current[i] = el;
          }}
          key={i}
          className="whitespace-pre"
          style={{ fontWeight: minWeight }}
        >
          {letter}
        </span>
      ))}
    </span>
  );
};

export default ProximityText;
