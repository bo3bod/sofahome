import { useEffect, useState } from "react";
import { toast } from "sonner";
import { db } from "@/lib/data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "reset" | "change";
const rpc = (fn: string, args: Record<string, unknown>) => (db as unknown as { rpc: (f: string, a: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }> }).rpc(fn, args);
const pinInput = (value: string, set: (v: string) => void, placeholder: string, autoFocus = false) => (
  <Input type="password" inputMode="numeric" autoComplete="off" maxLength={4} autoFocus={autoFocus} placeholder={placeholder}
    value={value} onChange={(e) => set(e.target.value.replace(/\D/g, "").slice(0, 4))} className="text-center font-mono text-xl tracking-[0.6em]" />
);

export function DuplicatePinDialog({ open, onOpenChange, mode, docId, docNumber, onDone }: {
  open: boolean; onOpenChange: (o: boolean) => void; mode: Mode; docId?: string; docNumber?: string; onDone?: () => void;
}) {
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [pin, setPin] = useState(""); const [next, setNext] = useState(""); const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPin(""); setNext(""); setConfirm(""); setHasPin(null);
    rpc("has_duplicate_pin", {}).then(({ data }) => setHasPin(Boolean(data)));
  }, [open]);

  const creating = hasPin === false || mode === "change";
  const submit = async () => {
    setBusy(true);
    try {
      if (creating) {
        if (next.length !== 4 || next !== confirm) return void toast.error("Les deux codes doivent être identiques (4 chiffres)");
        if (hasPin && pin.length !== 4) return void toast.error("Saisissez l'ancien code");
        const { error } = await rpc("set_duplicate_pin", { _new_pin: next, _old_pin: hasPin ? pin : null });
        if (error) return void toast.error(error.message);
        toast.success("Code secret enregistré");
        if (mode === "change") return onOpenChange(false);
        setHasPin(true); setPin(""); return;
      }
      if (pin.length !== 4) return void toast.error("Saisissez le code à 4 chiffres");
      const { error } = await rpc("reset_document_duplicate", { _doc_id: docId, _pin: pin });
      if (error) { setPin(""); return void toast.error(error.message); }
      toast.success("Mention DUPLICATA retirée"); onOpenChange(false); onDone?.();
    } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{creating ? (hasPin ? "Changer le code secret" : "Créer le code secret") : "Retirer DUPLICATA"}</DialogTitle>
          <DialogDescription>
            {creating ? "Ce code à 4 chiffres sera demandé pour retirer la mention DUPLICATA." : `Saisissez le code secret pour retirer la mention DUPLICATA de ${docNumber ?? "ce document"}.`}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          {hasPin === null ? <p className="text-center text-sm text-muted-foreground">Chargement…</p> : creating ? (
            <>
              {hasPin && pinInput(pin, setPin, "Ancien code", true)}
              {pinInput(next, setNext, "Nouveau code", !hasPin)}
              {pinInput(confirm, setConfirm, "Confirmer le code")}
            </>
          ) : pinInput(pin, setPin, "••••", true)}
          <Button type="submit" className="w-full" disabled={busy || hasPin === null}>{creating ? "Enregistrer le code" : "Valider"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
