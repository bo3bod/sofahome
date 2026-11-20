import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, FlaskConical, Activity, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/data';
import { managerHead } from '@/lib/brand';
import { EMPTY_TRACKING, integrationStatus, validateTracking, type TrackingSettings } from '@/lib/trackingSettings';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { applySavedTrackingConfiguration } from '@/lib/trackingConfiguration.functions';
export const Route = createFileRoute('/admin/tracking')({ head: () => managerHead('Tracking & Integrations', 'Gérez les outils de mesure et les intégrations SOFAHOME.'), component: TrackingPage });
function TrackingPage() {
  const qc = useQueryClient();
  const { data, error, isPending } = useQuery<TrackingSettings | null>({ queryKey: ['tracking', 'admin'], gcTime: 0, queryFn: async () => { const r = await db.from('tracking_settings').select('*').eq('id', 1).maybeSingle(); if (r.error) throw r.error; return r.data; } });
  const [form, setForm] = useState(EMPTY_TRACKING);
  const [busy, setBusy] = useState(false);
  const [test, setTest] = useState('');
  useEffect(() => { if (data) setForm(data); }, [data]);
  const update = <K extends keyof TrackingSettings>(key: K, value: TrackingSettings[K]) => setForm(f => ({ ...f, [key]: value }));
  const save = async () => { setBusy(true); try { const clean = validateTracking(form); const r = await db.from('tracking_settings').upsert({ ...clean, id: 1, updated_at: new Date().toISOString() }); if (r.error) throw r.error; await qc.invalidateQueries({ queryKey: ['tracking'] }); toast.success('Réglages enregistrés'); } catch (e) { toast.error(e instanceof Error ? e.message : 'Enregistrement impossible'); } finally { setBusy(false); } };
  if (error) return <p role="alert">Impossible de charger les réglages.</p>;
  return <div className="mx-auto max-w-5xl space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground"><Activity className="h-4 w-4" /> SOFAHOME Manager</div><h1 className="font-display text-2xl font-bold sm:text-3xl">Tracking & Integrations</h1></div><Button onClick={save} disabled={busy || isPending}><Save className="h-4 w-4" /> Enregistrer</Button></header>
    <Button variant="outline" disabled={busy || isPending} onClick={async () => { setBusy(true); try { await applySavedTrackingConfiguration(); await qc.invalidateQueries({ queryKey: ['tracking'] }); toast.success('Identifiants enregistrés, options conservées.'); } catch (e) { toast.error(e instanceof Error ? e.message : 'Enregistrement impossible'); } finally { setBusy(false); } }}><ShieldCheck className="h-4 w-4" /> Utiliser les identifiants sauvegardés</Button>
    <div className="grid gap-4 md:grid-cols-2">{([
      ['Meta Pixel', 'meta_id', 'meta_enabled', '123456789012345'], ['Google Analytics 4', 'ga4_id', 'ga4_enabled', 'G-XXXXXXXXXX'], ['Google Tag Manager', 'gtm_id', 'gtm_enabled', 'GTM-XXXXXXX']
    ] as const).map(([title, id, enabled, placeholder]) => <section key={id} className="space-y-4 rounded-lg border bg-card p-5 text-card-foreground"><div className="flex items-center justify-between gap-3"><h2 className="font-semibold">{title}</h2><Switch aria-label={`Activer ${title}`} checked={form[enabled]} onCheckedChange={value => update(enabled, value)} /></div><span className="inline-block text-xs text-muted-foreground">{integrationStatus(form[enabled], form[id])}</span><label className="block space-y-2 text-sm"><span>Identifiant {title}</span><Input dir="ltr" placeholder={placeholder} value={form[id]} onChange={e => update(id, e.target.value)} /></label>{id === 'meta_id' && <div className="text-xs text-muted-foreground">PageView · ViewContent · AddToCart · InitiateCheckout<br />Purchase : commande enregistrée avec succès, pas un paiement encaissé.</div>}{id === 'gtm_id' && <p className="text-xs text-muted-foreground">Les intégrations directes doivent être désactivées. Gérez les règles des balises et les événements dans votre conteneur.</p>}</section>)}
    <section className="space-y-4 rounded-lg border bg-card p-5 text-card-foreground"><div className="flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 font-semibold"><FlaskConical className="h-4 w-4" /> Mode test local</h2><Switch aria-label="Mode test local" checked={form.test_mode} onCheckedChange={v => update('test_mode', v)} /></div><p className="text-sm text-muted-foreground">Aucune donnée n'est envoyée aux plateformes lorsque ce mode est activé.</p><Button variant="outline" onClick={() => { try { const s = validateTracking(form); setTest(`Validation réussie · Meta ${integrationStatus(s.meta_enabled, s.meta_id)} · GA4 ${integrationStatus(s.ga4_enabled, s.ga4_id)} · GTM ${integrationStatus(s.gtm_enabled, s.gtm_id)}. Réception fournisseur non vérifiée.`); } catch (e) { setTest(e instanceof Error ? e.message : 'Erreur'); } }}><FlaskConical className="h-4 w-4" /> Vérifier la configuration</Button><p role="status" className="break-words text-sm">{test}</p></section></div>
    <section className="space-y-5 rounded-lg border bg-card p-5 text-card-foreground"><div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Codes de suivi personnalisés</h2><Switch aria-label="Activer les codes personnalisés" checked={form.custom_enabled} onCheckedChange={v => update('custom_enabled', v)} /></div><p className="text-sm text-muted-foreground">Balises externes HTTPS Clarity ou Hotjar uniquement. Les codes libres, HTML et scripts inline sont refusés pour protéger les commandes et les comptes.</p><div className="grid gap-4 md:grid-cols-2">{(['custom_head', 'custom_body'] as const).map(key => <label key={key} className="block space-y-2 text-sm"><span>{key === 'custom_head' ? 'Code HEAD' : 'Code BODY'}</span><Textarea dir="ltr" className="min-h-40 font-mono text-xs" value={form[key]} onChange={e => update(key, e.target.value)} placeholder={'<script src="https://www.clarity.ms/tag/VOTREID" async></script>'} /></label>)}</div></section>
    <div className="flex items-start gap-3 border-t pt-5 text-sm text-muted-foreground"><ShieldCheck className="h-5 w-5 shrink-0" /><p>Les réglages sont réservés aux administrateurs. Les outils attendent l'autorisation de suivi applicable. Le chargement d'un script ne prouve pas la réception d'un événement. Vérifiez les restrictions du jeu de données et les Conditions des outils professionnels Meta.</p></div>
  </div>;
}
