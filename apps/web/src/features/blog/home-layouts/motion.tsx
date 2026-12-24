import { type ReactNode, useEffect, useRef, useState } from 'react';

import type { MotionPreset } from './motion-utils';
import { formatNumber } from './utils';

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export const HERO_MEDIA_MOTION_CLASS = 'sim-hero-kenburns';

export function AnimatedCounter({
  value,
  duration = 1600,
  suffix = '',
  className = '',
}: {
  value: number;
  duration?: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? value : 0));
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      value <= 0 ||
      prefersReducedMotion() ||
      typeof IntersectionObserver === 'undefined'
    ) {
      startedRef.current = true;
      const frame = window.requestAnimationFrame(() => setDisplay(value));
      return () => window.cancelAnimationFrame(frame);
    }

    let rafId = 0;
    let timerId = 0;
    const startCounting = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      timerId = window.setTimeout(() => {
        const startTime = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 2);
          setDisplay(Math.round(value * eased));
          if (progress < 1) {
            rafId = window.requestAnimationFrame(tick);
          }
        };
        rafId = window.requestAnimationFrame(tick);
      }, 160);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startCounting();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timerId) window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {formatNumber(display)}
      {suffix}
    </span>
  );
}

export function Reveal({
  children,
  variant = 'classic',
  delay = 0,
  immediate = false,
  className = '',
}: {
  children: ReactNode;
  variant?: MotionPreset;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => immediate || prefersReducedMotion());

  useEffect(() => {
    if (immediate || visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const frame = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate, visible]);

  if (immediate) {
    return (
      <div
        className={`sim-hero-enter sim-hero-enter--${variant} ${className}`}
        style={delay > 0 ? { animationDelay: `${delay}ms` } : undefined}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      className={`sim-reveal sim-reveal--${variant} ${className}`}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
