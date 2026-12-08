// A count-up number in React Bits GradientText. The HTML holds the final number (shown without
// JavaScript); on screen it counts up from 0 once, unless the visitor has turned motion off.
import { useEffect, useRef, useState } from 'react';
import GradientText from './GradientText';

const DURATION = 1200;

type Props = { value: number; suffix?: string; colors: string[] };

export function CountUp({ value, suffix = '', colors }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setShown(0);
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / DURATION, 1);
          setShown(Math.round(value * (1 - (1 - t) ** 3))); // ease-out
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }, // start once the number is mostly on screen, not when its top edge peeks in
    );
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <span ref={ref}>
      <GradientText colors={colors}>
        {shown}
        {suffix}
      </GradientText>
    </span>
  );
}
