import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, Field, MediaUploader } from "./fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db, useAdminSettings, useInvalidate } from "@/lib/data";
import { CHECKOUT_COPY, checkoutCopy, type CheckoutPresentation } from "@/lib/checkoutCopy";
import { Save } from "lucide-react";

export function CheckoutSettings() {
  const { data: settings } = useAdminSettings();
  const invalidate = useInvalidate();
  const [config, setConfig] = useState<CheckoutPresentation>({});
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (settings) setConfig(settings.theme.checkout ?? {}); }, [settings]);
  const copy = checkoutCopy(config);
  const save = async () => {
    if (!settings) return;
    setSaving(true);
    const { error } = await db.from("settings").update({ theme: { ...settings.theme, checkout: config } }).eq("id", 1);
    setSaving(false);
    if (error) return toast.error(error.message);
    invalidate("settings");
    toast.success("Page de commande enregistrée");
  };
  return <Card title="Page de commande">
    <div className="space-y-5">
      <Field label="Logo de la page de commande" hint="Sans logo dédié, le logo de la boutique est utilisé.">
        <MediaUploader accept="image/*" multiple={false} value={config.logo_url ? [{ url: config.logo_url, type: "image" }] : []} onChange={(media) => setConfig({ ...config, logo_url: media[0]?.url ?? null })} label="Changer le logo" />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        {(Object.keys(CHECKOUT_COPY) as (keyof typeof CHECKOUT_COPY)[]).map((key) => <Field key={key} label={CHECKOUT_COPY[key]}>
          <Input aria-label={CHECKOUT_COPY[key]} value={copy[key]} onChange={(event) => setConfig({ ...config, copy: { ...config.copy, [key]: event.target.value } })} />
        </Field>)}
      </div>
      <Button onClick={save} disabled={saving || !settings}><Save /> Enregistrer la page de commande</Button>
    </div>
  </Card>;
}