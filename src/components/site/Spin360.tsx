import { StoreImage } from "@/components/site/StoreImage";
import { useRef, useState } from "react";
import { Rotate3d } from "lucide-react";

/** Drag-to-rotate 360° viewer from a sequence of images. */
export function Spin360({ images }: { images: string[] }) {
  const [i, setI] = useState(0);
  const start = useRef<{ x: number; i: number } | null>(null);
  const n = images.length;
  return (
    <div
      className="relative h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
      onPointerDown={(e) => { start.current = { x: e.clientX, i }; (e.target as Element).setPointerCapture?.(e.pointerId); }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const step = Math.round((e.clientX - start.current.x) / 12);
        setI((((start.current.i - step) % n) + n) % n);
      }}
      onPointerUp={() => (start.current = null)}
    >
      {images.map((src, idx) => (
        <StoreImage key={idx} loading={idx === i ? "eager" : "lazy"} src={src} alt="" draggable={false} className={`absolute inset-0 h-full w-full object-contain ${idx === i ? "" : "invisible"}`} />
      ))}
      <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-secondary/80 px-3 py-1 text-xs text-secondary-foreground">
        <Rotate3d className="h-3.5 w-3.5" /> Glissez pour pivoter à 360°
      </div>
    </div>
  );
}
