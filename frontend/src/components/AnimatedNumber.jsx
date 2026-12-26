import { useEffect, useState } from "react";

function AnimatedNumber({ value, duration = 650 }) {
  const target = Number(value);
  const isNumeric = Number.isFinite(target);
  const [displayedValue, setDisplayedValue] = useState(
    isNumeric ? 0 : value
  );

  useEffect(() => {
    if (!isNumeric) return undefined;

    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
    const startTime = performance.now();
    let frameId;

    const update = (time) => {
      const progress = reducedMotion
        ? 1
        : Math.min(1, (time - startTime) / duration);
      setDisplayedValue(Math.round(target * progress));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(update);
      }
    };

    frameId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(frameId);
  }, [duration, isNumeric, target]);

  return isNumeric
    ? displayedValue.toLocaleString()
    : value;
}

export default AnimatedNumber;
