import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

/**
 * Small count-up animation for dashboard statistics.
 * Reduced-motion users see the final value immediately.
 */
export default function AnimatedNumber({ value = 0, decimals = 0, duration = 700 }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const safeValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [displayValue, setDisplayValue] = useState(
    prefersReducedMotion ? safeValue : 0,
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(safeValue);
      return undefined;
    }

    let frame = 0;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(safeValue * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [safeValue, duration, prefersReducedMotion]);

  return <span className="tabular-nums">{displayValue.toFixed(decimals)}</span>;
}
