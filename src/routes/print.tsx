import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/print")({
  ssr: false,
  head: () => ({ meta: [{ title: "Impression — SOFAHOME" }, { name: "description", content: "Impression de documents SOFAHOME." }, { property: "og:title", content: "Impression — SOFAHOME" }, { property: "og:description", content: "Impression de documents SOFAHOME." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: PrintPage,
});

function PrintPage() {
  useEffect(() => {
    try {
      const html = decodeURIComponent(escape(atob(window.location.hash.slice(1))));
      document.open();
      document.write(html.replace("</body>", "<script>setTimeout(()=>window.print(),400)</script></body>"));
      document.close();
    } catch {}
  }, []);
  return <p style={{ padding: 24 }}>Document introuvable.</p>;
}
