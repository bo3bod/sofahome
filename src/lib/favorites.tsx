import { useEffect, useState } from "react";

const KEY = "sofamaroc_favs";
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };

/** Favoris (cœur) stockés sur l'appareil du client. */
export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setIds(read());
    sync();
    window.addEventListener("favs", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("favs", sync); window.removeEventListener("storage", sync); };
  }, []);
  const toggle = (id: string) => {
    const cur = read();
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("favs"));
  };
  return { ids, has: (id: string) => ids.includes(id), toggle };
}
