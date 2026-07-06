"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

interface CountUpProps {
  value: number;
  format: (value: number) => string;
  duration?: number;
  className?: string;
}

/**
 * Animated number that counts up once when it enters the viewport.
 * Outside the one-shot animation the displayed text is derived directly
 * from `value`, so server rendering, reduced motion and later salary
 * changes all show the exact final value without re-animating.
 */
export function CountUp({ value, format, duration = 1.4, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-48px 0px" });
  const reducedMotion = useReducedMotion();
  const [frame, setFrame] = useState<string | null>(null);
  const played = useRef(false);
  const formatRef = useRef(format);
  const valueRef = useRef(value);

  useEffect(() => {
    formatRef.current = format;
    valueRef.current = value;
  });

  useEffect(() => {
    if (!inView || reducedMotion || played.current) return;
    played.current = true;
    const controls = animate(0, valueRef.current, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setFrame(formatRef.current(latest)),
      onComplete: () => setFrame(null),
    });
    return () => controls.stop();
  }, [inView, reducedMotion, duration]);

  return (
    <span ref={ref} className={className}>
      {frame ?? format(value)}
    </span>
  );
}
