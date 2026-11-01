import { managerHead } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import { db, useProducts, useSettings, useInvalidate, type Product } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/admin/categories")({ head: () => managerHead("Catégories", "Gérez les catégories des produits SOFAHOME."), component: Categories });

const catOf = (p: Product) => (((p as any).category ?? "") as string).trim();

function Categories() {
  const { data: products = [] } = useProducts();
  const inv = useInvalidate();
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [newName, setNewName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const { data: settings } = useSettings();
  const saved: string[] = ((settings as any)?.categories ?? []) as string[];
  const cats = Array.from(new Set([...saved, ...products.map(catOf)].filter(Boolean)));
  const saveList = async (list: string[]) => {
    const { error } = await db.from("settings").update({ categories: Array.from(new Set(list.filter(Boolean))) } as any).eq("id", 1);
    if (error) { toast.error(error.message); return false; }
    inv("settings"); return true;
  };

  const setCat = async (ids: string[], value: string) => {
    const { error } = await db.from("products").update({ category: value }).in("id", ids);
    if (error) { toast.error(error.message); return false; }
    inv("products"); return true;
  };
  const idsIn = (c: string) => products.filter((p) => catOf(p) === c).map((p) => p.id);

  const rename = async (c: string) => {
    if (!name.trim()) return;
    const ids = idsIn(c);
    if (ids.length && !(await setCat(ids, name.trim()))) return;
    if (await saveList(cats.map((x) => (x === c ? name.trim() : x)))) { toast.success("Modifié"); setEditing(null); }
  };
  const remove = async (c: string) => {
    if (!confirm(`Supprimer la catégorie « ${c}» ? Les produits resteront sans catégorie.`)) return;
    const ids = idsIn(c);
    if (ids.length && !(await setCat(ids, ""))) return;
    if (await saveList(cats.filter((x) => x !== c))) toast.success("Supprimé");
  };
  const create = async () => {
    const n = newName.trim();
    if (!n) return toast.error("Saisissez un nom de catégorie");
    if (picked.length && !(await setCat(picked, n))) return;
    if (await saveList([...cats, n])) { toast.success("Ajouté"); setNewName(""); setPicked([]); }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Catégories</h1>

      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <h2 className="font-bold">Ajouter une catégorie</h2>
        <p className="text-xs text-muted-foreground">Les produits sont facultatifs : vous pouvez les ajouter plus tard.</p>
        <Input placeholder="Nom de la catégorie" value={newName} onChange={(e) => setNewName(e.target.value)} list="cats" />
        <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
        <div className="flex flex-wrap gap-2">
          {products.map((p) => {
            const on = picked.includes(p.id);
            return (
              <button key={p.id} type="button" onClick={() => setPicked(on ? picked.filter((x) => x !== p.id) : [...picked, p.id])}
                className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                {on && <Check className="h-3 w-3" />} {p.title}
              </button>
            );
          })}
        </div>
        <Button onClick={create}><Plus className="h-4 w-4" /> Enregistrer</Button>
      </div>

      <div className="grid gap-3">
        {cats.length === 0 && <p className="text-muted-foreground">Aucune catégorie pour le moment.</p>}
        {cats.map((c) => (
          <div key={c} className="flex items-center gap-3 rounded-2xl border bg-card p-4">
            {editing === c ? (
              <>
                <Input value={name} onChange={(e) => setName(e.target.value)} className="flex-1" autoFocus />
                <Button size="sm" onClick={() => rename(c)}>Enregistrer</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Annuler</Button>
              </>
            ) : (
              <>
                <div className="flex-1">
                  <div className="font-bold">{c}</div>
                  <div className="text-xs text-muted-foreground">{idsIn(c).length} Produit</div>
                </div>
                <Button size="icon" variant="ghost" onClick={() => { setEditing(c); setName(c); }} aria-label="Modifier"><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => remove(c)} aria-label="Supprimer"><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
