import type { ReactNode } from "react";

// Line icons drawn after the reference: recycle-leaves, box, headset, sofa-with-hearts.
const P = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const ICONS: Record<string, { label: string; svg: ReactNode }> = {
  durable: {
    label: "Produit durable",
    svg: (
      <g {...P}>
        <path d="M32 8 L22 25 M32 8 L42 25" />
        <path d="M14 40 L9 49 Q7 54 13 54 L26 54" />
        <path d="M50 40 L55 49 Q57 54 51 54 L38 54" />
        <path d="M22 25 L18 32 M42 25 L46 32" />
        <path d="M12 30 Q6 22 14 16 Q20 22 12 30Z" />
        <path d="M44 56 Q38 62 30 56 Q38 50 44 56Z" />
        <path d="M27 24 h4 v16 h-4z M33 24 h4 v16 h-4z" />
      </g>
    ),
  },
  delivery: {
    label: "Livraison",
    svg: (
      <g {...P}>
        <path d="M8 18 L32 8 L56 18 L56 46 L32 56 L8 46 Z" />
        <path d="M8 18 L32 28 L56 18 M32 28 L32 56" />
        <path d="M20 13 L44 23 L44 31" />
        <path d="M15 32 h4 v12 h-4z M21 34 h4 v12 h-4z" />
      </g>
    ),
  },
  support: {
    label: "Service client",
    svg: (
      <g {...P}>
        <path d="M12 34 V28 A20 20 0 0 1 52 28 V34" />
        <rect x="7" y="30" width="8" height="14" rx="3" />
        <rect x="49" y="30" width="8" height="14" rx="3" />
        <path d="M20 38 Q32 50 44 38" />
        <path d="M53 44 Q53 56 36 56 h-3" />
      </g>
    ),
  },
  custom: {
    label: "Sur mesure",
    svg: (
      <g {...P}>
        <path d="M8 30 v18 h48 V30" />
        <path d="M8 30 h6 v10 h36 V30 h6" />
        <rect x="14" y="22" width="16" height="14" />
        <rect x="30" y="22" width="20" height="14" />
        <path d="M22 32 l-4-4 a2.5 2.5 0 0 1 4-3 a2.5 2.5 0 0 1 4 3z" />
        <path d="M48 20 l-6-6 a3.5 3.5 0 0 1 6-4 a3.5 3.5 0 0 1 6 4z" />
        <path d="M12 48 v4 M52 48 v4" />
      </g>
    ),
  },
  warranty: {
    label: "Garantie",
    svg: (
      <g {...P}>
        <path d="M32 6 L54 14 V30 Q54 48 32 58 Q10 48 10 30 V14 Z" />
        <path d="M22 32 L29 39 L43 25" />
      </g>
    ),
  },
};

export const FEATURE_ICON_KEYS = Object.keys(ICONS);
export const featureIconLabel = (k: string) => ICONS[k]?.label ?? k;

export function FeatureIcon({ name, className = "h-14 w-14" }: { name: string; className?: string }) {
  const ic = ICONS[name];
  if (!ic) return <span className="text-4xl">{name}</span>;
  return <svg viewBox="0 0 64 64" className={className} aria-hidden>{ic.svg}</svg>;
}
