import { useEffect, useRef, useState } from "react";
import { X, Minus, Plus, FlipHorizontal, Camera } from "lucide-react";

/** Opens the device camera and overlays the product image; customer can drag, scale and flip it. */
export function ARCamera({ image, onClose }: { image: string; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 80 });
  const [scale, setScale] = useState(1);
  const [flip, setFlip] = useState(false);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      .then((s) => {
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }
      })
      .catch(() => setErr("Impossible d'ouvrir la caméra. Veuillez autoriser l'accès à la caméra dans les paramètres du navigateur."));
    if (!navigator.mediaDevices) setErr("Ce navigateur ne prend pas en charge la caméra.");
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, []);

  return (
    <div className="fixed inset-0 z-[60] bg-secondary">
      <video ref={videoRef} playsInline muted className="absolute inset-0 h-full w-full object-cover" />
      {err && <div className="absolute inset-x-4 top-20 rounded-xl bg-card p-4 text-center text-sm">{err}</div>}
      <img
        src={image}
        alt="Produit"
        draggable={false}
        className="absolute left-1/2 top-1/3 w-[70vw] max-w-md touch-none select-none drop-shadow-2xl mix-blend-multiply"
        style={{ transform: `translate(calc(-50% + ${pos.x}px), ${pos.y}px) scale(${scale}) scaleX(${flip ? -1 : 1})` }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }; (e.target as Element).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) setPos({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y }); }}
        onPointerUp={() => (drag.current = null)}
      />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-secondary/80 to-transparent p-4 text-secondary-foreground">
        <div className="flex items-center gap-2 text-sm"><Camera className="h-4 w-4" /> Faites glisser le produit à sa place</div>
        <button onClick={onClose} className="rounded-full bg-card/20 p-2" aria-label="Fermer"><X className="h-5 w-5" /></button>
      </div>
      <div className="absolute inset-x-0 bottom-6 flex justify-center gap-3">
        <button onClick={() => setScale((s) => Math.max(0.3, s - 0.1))} className="rounded-full bg-card p-3 shadow" aria-label="Dézoomer"><Minus className="h-5 w-5" /></button>
        <button onClick={() => setFlip((f) => !f)} className="rounded-full bg-brand p-3 text-primary-foreground shadow" aria-label="Inverser"><FlipHorizontal className="h-5 w-5" /></button>
        <button onClick={() => setScale((s) => Math.min(3, s + 0.1))} className="rounded-full bg-card p-3 shadow" aria-label="Zoomer"><Plus className="h-5 w-5" /></button>
      </div>
    </div>
  );
}
