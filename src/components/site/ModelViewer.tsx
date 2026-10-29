import { createElement, useEffect, useState } from "react";

let loading: Promise<void> | null = null;
function loadModelViewer() {
  if (typeof window === "undefined") return Promise.resolve();
  if (customElements.get("model-viewer")) return Promise.resolve();
  if (!loading) {
    loading = new Promise((res) => {
      const s = document.createElement("script");
      s.type = "module";
      s.src = "https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";
      s.onload = () => res();
      document.head.appendChild(s);
    });
  }
  return loading;
}

/** 3D model (GLB/GLTF) with built-in AR ("view in your space") on supported phones. */
export function ModelViewer({ src, poster, alt }: { src: string; poster?: string; alt: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { loadModelViewer().then(() => setReady(true)); }, []);
  if (!ready) return <div className="flex h-full items-center justify-center text-sm text-muted-foreground">جاري تحميل العرض ثلاثي الأبعاد...</div>;
  return createElement("model-viewer", {
    src,
    poster,
    alt,
    "camera-controls": true,
    "auto-rotate": true,
    ar: true,
    "ar-modes": "webxr scene-viewer quick-look",
    "shadow-intensity": "1",
    style: { width: "100%", height: "100%", background: "transparent" },
  });
}
