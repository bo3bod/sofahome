import { useEffect } from "react";
import { Instagram } from "lucide-react";
import { instagramPostUrl } from "@/lib/instagram";

declare global { interface Window { instgrm?: { Embeds: { process: () => void } } } }

export function InstagramFeed({ title, posts, profile }: { title?: string; posts: string[]; profile?: string | null }) {
  const urls = posts.map(instagramPostUrl).filter((u): u is string => !!u);
  const key = urls.join("|");
  useEffect(() => {
    if (!urls.length) return;
    if (window.instgrm) { window.instgrm.Embeds.process(); return; }
    if (document.getElementById("ig-embed-js")) return;
    const s = document.createElement("script");
    s.id = "ig-embed-js"; s.async = true; s.src = "https://www.instagram.com/embed.js";
    s.onload = () => window.instgrm?.Embeds.process();
    document.body.appendChild(s);
  }, [key]);
  if (!urls.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 flex flex-col items-center gap-2 text-center">
        <h2 className="font-display text-2xl font-bold md:text-3xl">{title || "Suivez-nous sur Instagram"}</h2>
        <span className="h-[3px] w-14 bg-brand" />
        {profile && <a href={profile} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"><Instagram className="h-4 w-4" /> Voir notre compte</a>}
      </div>
      <div key={key} className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {urls.map((u) => (
          <div key={u} className="flex justify-center overflow-hidden">
            <blockquote className="instagram-media" data-instgrm-permalink={u} data-instgrm-version="14" style={{ margin: 0, width: "100%", minWidth: 0, maxWidth: 540 }}>
              <a href={u} target="_blank" rel="noreferrer">Voir sur Instagram</a>
            </blockquote>
          </div>
        ))}
      </div>
    </section>
  );
}
