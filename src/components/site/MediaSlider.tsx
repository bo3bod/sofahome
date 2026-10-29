import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Slider } from "@/lib/data";
import { useIsMobile } from "@/hooks/use-mobile";

export function MediaSlider({ slider }: { slider: Slider }) {
  const [i, setI] = useState(0);
  const isMobile = useIsMobile();
  const items = slider.items ?? [];
  const n = items.length;

  useEffect(() => {
    if (!slider.autoplay || n < 2) return;
    const cur = items[i];
    if (cur?.type === "video") return; // advance on video end
    const t = setTimeout(() => setI((x) => (x + 1) % n), slider.interval_ms || 5000);
    return () => clearTimeout(t);
  }, [i, n, slider.autoplay, slider.interval_ms]);

  if (!n) return null;
  const height = isMobile ? slider.mobile_height : slider.height;

  return (
    <section className="mx-auto w-full" style={{ maxWidth: slider.max_width > 0 ? slider.max_width : undefined }}>
      <div className="relative w-full overflow-hidden bg-secondary" style={{ height }}>
        {items.map((m, idx) => (
          <div key={idx} className={`absolute inset-0 transition-opacity duration-700 ${idx === i ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            {m.type === "video" ? (
              <video
                src={m.url}
                className="h-full w-full object-cover"
                autoPlay={idx === i}
                muted
                playsInline
                loop={n < 2}
                onEnded={() => setI((x) => (x + 1) % n)}
                ref={(el) => { if (el) { if (idx === i) el.play().catch(() => {}); else el.pause(); } }}
              />
            ) : (
              <img src={m.url} alt={m.title ?? ""} className="h-full w-full object-cover" />
            )}
            {(m.title || m.subtitle || m.button_text) && (
              <div className="absolute inset-0 flex items-center bg-gradient-to-l from-secondary/75 via-secondary/30 to-transparent">
                <div className="mx-auto w-full max-w-7xl px-6 text-secondary-foreground">
                  <div className="max-w-lg animate-fade-up">
                    {m.title && <h2 className="font-display text-4xl font-bold leading-tight md:text-6xl">{m.title}</h2>}
                    {m.subtitle && <p className="mt-3 text-base opacity-90 md:text-lg">{m.subtitle}</p>}
                    {m.button_text && (
                      <a href={m.button_link || "#products"} className="mt-6 inline-block rounded-full bg-brand px-8 py-3 font-bold text-primary-foreground shadow-brand transition hover:opacity-90">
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
            <button onClick={() => setI((i - 1 + n) % n)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-card/80 p-2 shadow" aria-label="السابق"><ChevronRight className="h-5 w-5" /></button>
            <button onClick={() => setI((i + 1) % n)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-card/80 p-2 shadow" aria-label="التالي"><ChevronLeft className="h-5 w-5" /></button>
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
              {items.map((_, idx) => (
                <button key={idx} onClick={() => setI(idx)} className={`h-2 rounded-full transition-all ${idx === i ? "w-8 bg-brand" : "w-2 bg-card/70"}`} aria-label={`شريحة ${idx + 1}`} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
