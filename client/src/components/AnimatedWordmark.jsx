import { useEffect, useRef } from 'react';

export default function AnimatedWordmark() {
  const root = useRef(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return undefined;
    const strips = root.current?.querySelectorAll('[data-strip]');
    strips?.forEach((strip, index) => {
      strip.animate(
        [
          { transform: 'translateY(105%)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 }
        ],
        {
          duration: 520,
          delay: index * 26,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'both'
        }
      );
    });
    return () => strips?.forEach((strip) => strip.getAnimations().forEach((animation) => animation.cancel()));
  }, []);

  const strips = Array.from({ length: 18 }, (_, index) => ({
    left: `${(index / 18) * 100}%`,
    width: `${100 / 18 + 0.25}%`
  }));

  return (
    <div ref={root} className="wordmark" aria-label="shopkhata">
      <span className="sr-only">shopkhata</span>
      {strips.map((style, index) => (
        <span
          key={index}
          data-strip
          className="wordmark-strip"
          style={{ left: style.left, width: style.width }}
          aria-hidden="true"
        >
          <span style={{ left: `-${index * (100 / 18)}%` }}>shopkhata</span>
        </span>
      ))}
    </div>
  );
}
