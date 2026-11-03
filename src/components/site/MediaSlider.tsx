import { StoreImage } from "@/components/site/StoreImage";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Move } from "lucide-react";
import type { Slider, SlideKey, SlidePos, Media } from "@/lib/data";
import { useIsMobile } from "@/hooks/use-mobile";

export const DEFAULT_POS: Record<SlideKey, SlidePos> = {
  brand: { x: 50, y: 18 },
  subtitle: { x: 25, y: 58 },
  title: { x: 25, y: 70 },
  button: { x: 80, y: 80 },
};
const KEY_LABEL: Record<SlideKey, string> = { brand: "Marque", title: "Titre", subtitle: "Sous-titre", button: "Bouton" };

type Props = {
  slider: Slider;
  editable?: boolean;
  priority?: boolean;
  tall?: boolean;
  onMove?: (idx: number, key: SlideKey, pos: SlidePos) => void;
};

export function MediaSlider({ slider, editable, onMove, priority = false, tall = false }: Props) {
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<SlideKey | null>(null);
  const isMobile = useIsMobile();
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<SlideKey | null>(null);
  const touchX = useRef<number | null>(null);
  const [ratios, setRatios] = useState<Record<number, number>>({});
  const setRatio = (idx: number, w: number, h: number) => { if (w && h) setRatios((r) => (r[idx] ? r : { ...r, [idx]: w / h })); };
  const items = slider.items ?? [];
  const n = items.length;
  const [visited, setVisited] = useState<number[]>([0]);
  useEffect(() => { setVisited((old) => old.includes(i) ? old : [...old, i]); }, [i]);

  useEffect(() => { if (i >= n && n) setI(0); }, [n, i]);
  useEffect(() => {
    if (editable || !slider.autoplay || n < 2) return;
    const cur = items[i];
    if (cur?.type === "video") return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), slider.interval_ms || 5000);
    return () => clearTimeout(t);
  }, [i, n, slider.autoplay, slider.interval_ms, editable]);

  if (!n) return null;
  const height = isMobile ? slider.mobile_height : slider.height;
  const cur = items[i];
  const posOf = (m: Media, k: SlideKey) => m.pos?.[k] ?? DEFAULT_POS[k];
  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v * 10) / 10));
  const nudge = (dx: number, dy: number) => {
    if (!sel || !cur || !onMove) return;
    const p = posOf(cur, sel);
    onMove(i, sel, { x: clamp(p.x + dx), y: clamp(p.y + dy) });
  };

  const movable = (m: Media, idx: number, k: SlideKey, child: React.ReactNode) => {
    const p = posOf(m, k);
    const active = editable && idx === i;
    return (
      <div
        key={k}
        className={`absolute z-10 ${active ? "cursor-move touch-none select-none" : ""} ${active && sel === k ? "outline outline-2 outline-dashed outline-brand" : active ? "hover:outline hover:outline-1 hover:outline-dashed hover:outline-card" : ""}`}
        style={{ left: `${p.x}%`, top: `${p.y}%`, transform: "translate(-50%,-50%)" }}
        onPointerDown={active ? (e) => { e.preventDefault(); setSel(k); drag.current = k; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } : undefined}
        onPointerMove={active ? (e) => {
          if (drag.current !== k || !box.current || !onMove) return;
          const r = box.current.getBoundingClientRect();
          onMove(idx, k, { x: clamp(((e.clientX - r.left) / r.width) * 100), y: clamp(((e.clientY - r.top) / r.height) * 100) });
        } : undefined}
        onPointerUp={active ? () => { drag.current = null; } : undefined}
        onClickCapture={active ? (e) => e.preventDefault() : undefined}
      >
        {child}
      </div>
    );
  };

  const free = (m: Media) => editable || !!m.pos || !!m.brand?.some((s) => s.text);

  return (
    <section className="relative mx-auto w-full" style={{ maxWidth: slider.max_width > 0 ? slider.max_width : undefined }}>
      <div
        ref={box}
        tabIndex={editable ? 0 : undefined}
        onKeyDown={editable ? (e) => {
          const s = e.shiftKey ? 5 : 1;
          const map: Record<string, [number, number]> = { ArrowUp: [0, -s], ArrowDown: [0, s], ArrowLeft: [-s, 0], ArrowRight: [s, 0] };
          if (map[e.key] && sel) { e.preventDefault(); nudge(...map[e.key]); }
        } : undefined}
        onTouchStart={editable ? undefined : (e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={editable ? undefined : (e) => {
          if (touchX.current == null || n < 2) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 40) setI((x) => (dx < 0 ? (x + 1) % n : (x - 1 + n) % n));
        }}
        className={`relative w-full overflow-hidden outline-none ${isMobile ? "" : "bg-secondary"}`}
        style={isMobile ? { aspectRatio: String(Math.min(ratios[i] || 16 / 9, 2) / (tall ? 1.35 : 1)) } : { height }}
      >
        {items.map((m, idx) => (
          <div key={idx} className={`absolute inset-0 transition-opacity duration-700 ${idx === i ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            {(idx === i || visited.includes(idx)) && (m.type === "video" ? (
              <video
                src={m.url}
                preload={idx === i ? "metadata" : "none"}
                onLoadedMetadata={(e) => setRatio(idx, e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
                className={`h-full w-full ${isMobile ? "object-contain" : "object-cover"}`}
                autoPlay={idx === i}
                muted
                playsInline
                loop={n < 2 || editable}
                onEnded={() => setI((x) => (x + 1) % n)}
                ref={(el) => { if (el) { if (idx === i) el.play().catch(() => {}); else el.pause(); } }}
              />
            ) : (
              <StoreImage loading="eager" fetchPriority={priority && idx === i ? "high" : "auto"} src={m.url} onLoad={(e) => setRatio(idx, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)} alt={m.title ?? ""} className={`h-full w-full ${isMobile ? "object-contain" : "object-cover"}`} />
            ))}
            {free(m) ? (
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/40 via-transparent to-transparent">
                {m.brand?.some((s) => s.text) && movable(m, idx, "brand",
                  <div className="whitespace-nowrap font-display font-bold uppercase leading-none tracking-tight" style={{ fontSize: `${(m.brand_size || 64) * (isMobile ? 0.5 : 1)}px` }}>
                    {m.brand!.map((s, k) => <span key={k} style={{ color: s.color }}>{s.text}</span>)}
                  </div>)}
                {m.subtitle && movable(m, idx, "subtitle", <p className="whitespace-nowrap text-xl font-light text-secondary-foreground md:text-3xl">{m.subtitle}</p>)}
                {m.title && movable(m, idx, "title", <h2 className="whitespace-nowrap text-4xl font-light uppercase leading-none tracking-tight text-secondary-foreground md:text-8xl">{m.title}</h2>)}
                {m.button_text && movable(m, idx, "button",
                  <a href={m.button_link || "#products"} className="inline-block whitespace-nowrap bg-card px-8 py-4 text-sm font-bold uppercase tracking-wider text-card-foreground transition hover:bg-brand hover:text-primary-foreground md:px-10 md:py-5">{m.button_text}</a>)}
              </div>
            ) : (m.title || m.subtitle || m.button_text) && (
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-secondary/50 via-transparent to-transparent">
                <div className="mx-auto w-full max-w-7xl px-8 pb-16 text-secondary-foreground md:pb-24">
                  <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between animate-fade-up">
                    <div>
                      {m.subtitle && <p className="text-xl font-light md:text-3xl">{m.subtitle}</p>}
                      {m.title && <h2 className="text-5xl font-light uppercase leading-none tracking-tight md:text-8xl">{m.title}</h2>}
                    </div>
                    {m.button_text && (
                      <a href={m.button_link || "#products"} className="inline-block self-start bg-card px-10 py-5 text-sm font-bold uppercase tracking-wider text-card-foreground transition hover:bg-brand hover:text-primary-foreground md:self-auto md:mx-auto">
                        {m.button_text}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        {n > 1 && (
          <>
            <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
              {items.map((_, idx) => (
                <button key={idx} onClick={() => setI(idx)} className={`h-3 w-3 rounded-full transition-all ${idx === i ? "bg-card" : "bg-card/40"}`} aria-label={`Diapositive ${idx + 1}`} />
              ))}
            </div>
          </>
        )}
      </div>
        {editable && (
          <div className="z-30 mt-2 flex items-center justify-between gap-2 rounded-lg border bg-card/95 p-2 md:absolute md:right-12 md:top-3 md:mt-0 md:justify-start md:border-0 text-card-foreground shadow">
            <div className="flex flex-col gap-1 text-xs">
              <span className="flex items-center gap-1 font-semibold"><Move className="h-3 w-3" /> {sel ? KEY_LABEL[sel] : "Cliquez un élément"}</span>
              <div className="flex flex-wrap gap-1">
                {(Object.keys(KEY_LABEL) as SlideKey[]).map((k) => (
                  <button key={k} onClick={() => setSel(k)} className={`rounded px-1.5 py-0.5 ${sel === k ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{KEY_LABEL[k]}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-0.5">
              <span /><PadBtn onClick={() => nudge(0, -1)} label="Haut"><ArrowUp className="h-3 w-3" /></PadBtn><span />
              <PadBtn onClick={() => nudge(-1, 0)} label="Gauche"><ArrowLeft className="h-3 w-3" /></PadBtn>
              <span />
              <PadBtn onClick={() => nudge(1, 0)} label="Droite"><ArrowRight className="h-3 w-3" /></PadBtn>
              <span /><PadBtn onClick={() => nudge(0, 1)} label="Bas"><ArrowDown className="h-3 w-3" /></PadBtn><span />
            </div>
          </div>
        )}
    </section>
  );
}

function PadBtn({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return <button type="button" aria-label={label} onClick={onClick} className="flex h-6 w-6 items-center justify-center rounded bg-muted hover:bg-primary hover:text-primary-foreground">{children}</button>;
}
