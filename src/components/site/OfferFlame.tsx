import { useEffect, useState, type ReactNode } from "react";

/**
 * Offers hero icon: an animated flame whose badge cycles the discount
 * percentages impressively — descending -10% → -80%, then counting
 * back up (ascending) — looping forever. Pure visual, no data invented.
 */

const SEQUENCE = [10, 20, 40, 50, 70, 80, 70, 50, 40, 20];
const STEP_MS = 1100;

export function OfferFlame() {
  const [index, setIndex] = useState(0);
  const [flipKey, setFlipKey] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % SEQUENCE.length);
      setFlipKey((k) => k + 1);
    }, STEP_MS);
    return () => clearInterval(t);
  }, []);

  const pct = SEQUENCE[index];

  return (
    <div className="relative inline-flex flex-col items-center" aria-hidden>
      <span className="offer-flame-icon flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 md:h-20 md:w-20">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="offer-flame-svg h-9 w-9 text-brand md:h-12 md:w-12"
        >
          <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
      </span>
      <span
        key={flipKey}
        className="offer-flame-badge mt-2 inline-flex items-center rounded-full bg-brand px-4 py-1 font-display text-lg font-extrabold text-primary-foreground shadow-brand md:text-xl"
      >
        −{pct}%
      </span>
    </div>
  );
}

/** Compact header variant: the offers icon itself with a cycling discount badge. */
export function OfferIconBadge({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % SEQUENCE.length), STEP_MS);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative inline-flex">
      <span className="offer-flame-svg inline-flex">{children}</span>
      <span
        key={index}
        aria-hidden
        className="offer-flame-badge absolute -right-3.5 -top-2.5 inline-flex h-4 min-w-[30px] items-center justify-center rounded-full bg-brand px-1 text-center text-[9px] font-extrabold leading-none tabular-nums text-primary-foreground"
      >
        <span className="badge-count">−{SEQUENCE[index]}%</span>
      </span>
    </span>
  );
}
