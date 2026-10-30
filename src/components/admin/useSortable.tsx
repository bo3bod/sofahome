import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { GripVertical } from "lucide-react";

/** Move item i to position j (returns a new array). */
export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return arr;
  const n = [...arr];
  const [x] = n.splice(from, 1);
  n.splice(to, 0, x);
  return n;
}

/**
 * Mouse drag (from the grip handle) + keyboard reordering (focus a row, then ↑/↓).
 * Spread `rowProps(i)` on each row and render `<Grip {...gripProps(i)} />` inside it.
 */
export function useSortable<T>(items: T[], onChange: (v: T[]) => void) {
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [armed, setArmed] = useState<number | null>(null);
  const rows = useRef<(HTMLElement | null)[]>([]);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    onChange(moveItem(items, from, to));
    requestAnimationFrame(() => rows.current[to]?.focus());
  };

  const rowProps = (i: number) => ({
    ref: (el: HTMLElement | null) => { rows.current[i] = el; },
    tabIndex: 0,
    draggable: armed === i,
    "data-sort-over": over === i && drag !== null && drag !== i ? "" : undefined,
    onDragStart: (e: DragEvent) => { e.stopPropagation(); setDrag(i); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); },
    onDragOver: (e: DragEvent) => { if (drag === null) return; e.preventDefault(); e.stopPropagation(); if (over !== i) setOver(i); },
    onDrop: (e: DragEvent) => { if (drag === null) return; e.preventDefault(); e.stopPropagation(); move(drag, i); setDrag(null); setOver(null); setArmed(null); },
    onDragEnd: () => { setDrag(null); setOver(null); setArmed(null); },
    onKeyDown: (e: KeyboardEvent) => {
      if (e.target !== e.currentTarget) return; // don't hijack typing in inputs
      if (e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); move(i, i - 1); }
      if (e.key === "ArrowDown") { e.preventDefault(); e.stopPropagation(); move(i, i + 1); }
    },
    className: `outline-none transition focus-visible:ring-2 focus-visible:ring-brand data-[sort-over]:border-brand data-[sort-over]:ring-2 data-[sort-over]:ring-brand/40 ${drag === i ? "opacity-40" : ""}`,
  });

  const gripProps = (i: number) => ({
    onMouseDown: () => setArmed(i),
    onTouchStart: () => setArmed(i),
    onMouseUp: () => setArmed(null),
  });

  return { rowProps, gripProps };
}

export function Grip(props: { onMouseDown: () => void; onTouchStart: () => void; onMouseUp: () => void }) {
  return (
    <span {...props} title="Glisser pour déplacer (ou cliquez la ligne puis ↑ / ↓)" className="flex h-8 w-6 shrink-0 cursor-grab items-center justify-center text-muted-foreground hover:text-brand active:cursor-grabbing">
      <GripVertical className="h-4 w-4" />
    </span>
  );
}
