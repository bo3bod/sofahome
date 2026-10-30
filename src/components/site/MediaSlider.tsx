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
            <button onClick={() => setI((i - 1 + n) % n)} className="absolute left-0 top-1/2 flex h-28 w-10 -translate-y-1/2 items-center justify-center bg-card/90 text-card-foreground" aria-label="Précédent"><ChevronLeft className="h-6 w-6" /></button>
            <button onClick={() => setI((i + 1) % n)} className="absolute right-0 top-1/2 flex h-28 w-10 -translate-y-1/2 items-center justify-center bg-card/90 text-card-foreground" aria-label="Suivant"><ChevronRight className="h-6 w-6" /></button>
            <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
              {items.map((_, idx) => (
                <button key={idx} onClick={() => setI(idx)} className={`h-3 w-3 rounded-full transition-all ${idx === i ? "bg-card" : "bg-card/40"}`} aria-label={`Diapositive ${idx + 1}`} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
