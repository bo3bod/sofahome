/** Composition du produit : rembourrage + ressorts, icônes fines en couleur de la marque. */
export type Composition = { filling?: "foam" | "wood_foam" | null; springs?: boolean | null };

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function FoamIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...S}>
      <rect x="4" y="9" width="24" height="14" rx="3" />
      <circle cx="10" cy="14" r="1.2" /><circle cx="16" cy="17" r="1.4" /><circle cx="22" cy="13.5" r="1" />
      <circle cx="12" cy="19.5" r="0.9" /><circle cx="21" cy="19" r="1.2" />
    </svg>
  );
}
export function WoodFoamIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...S}>
      <rect x="4" y="6" width="24" height="10" rx="3" />
      <circle cx="10" cy="11" r="1" /><circle cx="17" cy="10" r="1.2" /><circle cx="22" cy="12" r="0.9" />
      <rect x="4" y="19" width="24" height="7" rx="1" />
      <path d="M7 22.5c3-1.5 6 1.5 9 0s6 1.5 9 0" />
    </svg>
  );
}
export function SpringIcon({ className = "h-8 w-8", off = false }: { className?: string; off?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...S}>
      <path d="M10 5h12M10 27h12" />
      <path d="M16 5c-6 0-6 3.5 0 3.5s6 3.5 0 3.5-6 3.5 0 3.5 6 3.5 0 3.5-6 3.5 0 3.5 6 3.5 0 3.5" />
      {off && (<><circle cx="16" cy="16" r="13" /><path d="M6.8 6.8l18.4 18.4" /></>)}
    </svg>
  );
}

export function CompositionBadges({ c }: { c?: Composition | null }) {
  if (!c || (!c.filling && c.springs == null)) return null;
  const items: { icon: React.ReactNode; label: string }[] = [];
  if (c.filling === "foam") items.push({ icon: <FoamIcon />, label: "100% mousse" });
  if (c.filling === "wood_foam") items.push({ icon: <WoodFoamIcon />, label: "Bois & mousse" });
  if (c.springs === true) items.push({ icon: <SpringIcon />, label: "Avec ressorts" });
  if (c.springs === false) items.push({ icon: <SpringIcon off />, label: "Sans ressorts" });
  return (
    <div>
      <div className="mb-2 text-sm font-semibold uppercase tracking-wide">Composition</div>
      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <div key={it.label} className="flex h-20 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 bg-card px-1 text-center">
            <span className="text-brand">{it.icon}</span>
            <span className="text-xs font-semibold">{it.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
