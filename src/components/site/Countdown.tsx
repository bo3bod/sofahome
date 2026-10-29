import { useEffect, useState } from "react";

export function Countdown({ to, compact }: { to: string; compact?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return null;
  const diff = Math.max(0, new Date(to).getTime() - now);
  const parts = [
    { v: Math.floor(diff / 86400000), l: "يوم" },
    { v: Math.floor((diff / 3600000) % 24), l: "ساعة" },
    { v: Math.floor((diff / 60000) % 60), l: "دقيقة" },
    { v: Math.floor((diff / 1000) % 60), l: "ثانية" },
  ];
  return (
    <div className="flex gap-2" dir="rtl">
      {parts.map((p) => (
        <div key={p.l} className={`flex flex-col items-center rounded-lg bg-secondary text-secondary-foreground ${compact ? "min-w-12 px-2 py-1" : "min-w-16 px-3 py-2"}`}>
          <span className={`font-bold tabular-nums ${compact ? "text-lg" : "text-2xl"}`}>{String(p.v).padStart(2, "0")}</span>
          <span className="text-[10px] opacity-70">{p.l}</span>
        </div>
      ))}
    </div>
  );
}
