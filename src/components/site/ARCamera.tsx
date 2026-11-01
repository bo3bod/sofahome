import { useEffect, useRef, useState } from "react";
import { X, Minus, Plus, FlipHorizontal, Camera, Download, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { coverCrop, productFilter } from "@/lib/cameraCapture";

/** Opens the device camera and overlays the product image; customer can drag, scale and flip it. */
export function ARCamera({ image, onClose }: { image: string; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 80 });
  const [scale, setScale] = useState(1);
  const [flip, setFlip] = useState(false);
  const [opacity, setOpacity] = useState(100);
  const [clarity, setClarity] = useState(100);
  const [cameraReady, setCameraReady] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const photoRef = useRef<string | null>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      .then((s) => {
        if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }
      })
      .catch(() => setErr("Impossible d'ouvrir la caméra. Veuillez autoriser l'accès à la caméra dans les paramètres du navigateur."));
    if (!navigator.mediaDevices) setErr("Ce navigateur ne prend pas en charge la caméra.");
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
      if (photoRef.current) URL.revokeObjectURL(photoRef.current);
    };
  }, []);

  const retake = () => {
    if (photoRef.current) URL.revokeObjectURL(photoRef.current);
    photoRef.current = null;
    setPhoto(null);
  };
  const capture = async () => {
    const video = videoRef.current;
    const product = imageRef.current;
    const stage = stageRef.current;
    if (!video || !product || !stage || !video.videoWidth || !product.naturalWidth) return;
    setCapturing(true);
    setErr(null);
    try {
      const bounds = stage.getBoundingClientRect();
      const productBounds = product.getBoundingClientRect();
      const canvas = document.createElement("canvas");
      const resolution = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(bounds.width * resolution);
      canvas.height = Math.round(bounds.height * resolution);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Capture indisponible sur ce navigateur.");
      ctx.scale(resolution, resolution);
      const crop = coverCrop(video.videoWidth, video.videoHeight, bounds.width, bounds.height);
      ctx.drawImage(video, crop.x, crop.y, crop.width, crop.height, 0, 0, bounds.width, bounds.height);
      ctx.save();
      ctx.globalAlpha = opacity / 100;
      ctx.globalCompositeOperation = "multiply";
      ctx.filter = productFilter(clarity);
      const x = productBounds.left - bounds.left;
      const y = productBounds.top - bounds.top;
      ctx.translate(x + (flip ? productBounds.width : 0), y);
      ctx.scale(flip ? -1 : 1, 1);
      ctx.drawImage(product, 0, 0, productBounds.width, productBounds.height);
      ctx.restore();
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Impossible de créer la photo.")), "image/png"));
      retake();
      const url = URL.createObjectURL(blob);
      photoRef.current = url;
      setPhoto(url);
    } catch (error) {
      setErr(error instanceof DOMException && error.name === "SecurityError"
        ? "Cette image ne permet pas la capture. Essayez une autre photo du produit."
        : error instanceof Error ? error.message : "Impossible de prendre la photo.");
    } finally { setCapturing(false); }
  };

  return (
    <div ref={stageRef} role="dialog" aria-modal="true" aria-label="Essayez-le chez vous" className="fixed inset-0 z-[60] bg-secondary">
      <video ref={videoRef} playsInline muted onPlaying={() => setCameraReady(true)} className="absolute inset-0 h-full w-full object-cover" />
      <img
        ref={imageRef}
        crossOrigin="anonymous"
        src={image}
        alt="Produit"
        onLoad={() => setImageReady(true)}
        onError={() => { setImageReady(false); setErr("Impossible de charger la photo du produit."); }}
        draggable={false}
        className={`absolute left-1/2 top-1/3 w-[70vw] max-w-md touch-none select-none mix-blend-multiply ${photo ? "invisible" : ""}`}
        style={{ opacity: opacity / 100, filter: productFilter(clarity), transform: `translate(calc(-50% + ${pos.x}px), ${pos.y}px) scale(${scale}) scaleX(${flip ? -1 : 1})` }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }; (e.target as Element).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) setPos({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y }); }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      />
      {photo && <img src={photo} alt="Photo de votre pièce avec le produit" className="absolute inset-0 h-full w-full object-contain bg-secondary" />}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-secondary/80 p-4 text-secondary-foreground">
        <div className="flex items-center gap-2 text-sm"><Camera className="h-4 w-4" /> {photo ? "Votre photo" : "Essayez-le chez vous"}</div>
        <Button onClick={onClose} variant="secondary" size="icon" aria-label="Fermer" title="Fermer"><X className="h-5 w-5" /></Button>
      </div>
      {err && <div role="alert" className="absolute inset-x-4 top-20 rounded-lg bg-card p-4 text-center text-sm text-card-foreground">{err}</div>}
      <div className="absolute inset-x-0 bottom-0 bg-card/95 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-card-foreground">
        <div className="mx-auto max-w-md space-y-4">
          {!photo && <>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3"><div className="flex justify-between text-sm"><span>Clarté</span><span>{clarity}%</span></div><Slider aria-label="Clarté du produit" min={50} max={150} step={5} value={[clarity]} onValueChange={([value]) => setClarity(value)} /></div>
              <div className="space-y-3"><div className="flex justify-between text-sm"><span>Transparence</span><span>{100 - opacity}%</span></div><Slider aria-label="Transparence du produit" min={0} max={90} step={5} value={[100 - opacity]} onValueChange={([value]) => setOpacity(100 - value)} /></div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Button onClick={() => setScale((s) => Math.max(0.3, s - 0.1))} variant="outline" size="icon" aria-label="Dézoomer" title="Dézoomer"><Minus className="h-5 w-5" /></Button>
              <Button onClick={() => setFlip((f) => !f)} variant="outline" size="icon" aria-label="Inverser" title="Inverser"><FlipHorizontal className="h-5 w-5" /></Button>
              <Button onClick={() => setScale((s) => Math.min(3, s + 0.1))} variant="outline" size="icon" aria-label="Zoomer" title="Zoomer"><Plus className="h-5 w-5" /></Button>
              <Button onClick={capture} disabled={!cameraReady || !imageReady || capturing}>{capturing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />} Prendre une photo</Button>
            </div>
          </>}
          {photo && <div className="flex justify-center gap-3">
            <Button onClick={retake} variant="outline"><RotateCcw className="h-4 w-4" /> Reprendre</Button>
            <Button asChild><a href={photo} download="sofahome-chez-vous.png"><Download className="h-4 w-4" /> Télécharger</a></Button>
          </div>}
        </div>
      </div>
    </div>
  );
}
