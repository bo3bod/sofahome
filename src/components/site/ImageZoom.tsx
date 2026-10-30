import { useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";

const MIN = 1, MAX = 5;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function ImageZoom({ src, alt, onClose }: { src: string; alt?: string; onClose: () => void }) {
  const [s, setS] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ d: number; s: number } | null>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const lastTap = useRef(0);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = o; };
  }, [onClose]);

  const zoom = (n: number) => { const v = clamp(n, MIN, MAX); setS(v); if (v === 1) setPos({ x: 0, y: 0 }); };
  const dist = () => { const [a, b] = [...pts.current.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-secondary/95 touch-none select-none"
      onWheel={(e) => zoom(s * (e.deltaY < 0 ? 1.15 : 0.87))}
      onPointerDown={(e) => {
        (e.target as Element).setPointerCapture?.(e.pointerId);
        pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.current.size === 2) start.current = { d: dist(), s };
        last.current = { x: e.clientX, y: e.clientY };
        const now = Date.now();
        if (pts.current.size === 1 && now - lastTap.current < 300) zoom(s > 1 ? 1 : 2.5);
        lastTap.current = now;
      }}
      onPointerMove={(e) => {
        if (!pts.current.has(e.pointerId)) return;
        pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.current.size === 2 && start.current) zoom(start.current.s * dist() / start.current.d);
        else if (pts.current.size === 1 && last.current && s > 1) {
          const dx = e.clientX - last.current.x, dy = e.clientY - last.current.y;
          setPos((p) => ({ x: p.x + dx, y: p.y + dy }));
          last.current = { x: e.clientX, y: e.clientY };
        }
      }}
      onPointerUp={(e) => { pts.current.delete(e.pointerId); if (pts.current.size < 2) start.current = null; last.current = null; }}
      onPointerCancel={(e) => pts.current.delete(e.pointerId)}
    >
      <img src={src} alt={alt} draggable={false} className="max-h-full max-w-full object-contain transition-transform duration-75"
        style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${s})` }} />
      <button aria-label="Fermer" onPointerDown={(e) => e.stopPropagation()} onClick={onClose}
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
        <X className="h-6 w-6" />
      </button>
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3" onPointerDown={(e) => e.stopPropagation()}>
        <button aria-label="Dézoomer" onClick={() => zoom(s / 1.5)} className="flex h-11 w-11 items-center justify-center rounded-full bg-background text-foreground shadow"><ZoomOut className="h-5 w-5" /></button>
        <button aria-label="Zoomer" onClick={() => zoom(s * 1.5)} className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow"><ZoomIn className="h-5 w-5" /></button>
      </div>
    </div>
  );
}
