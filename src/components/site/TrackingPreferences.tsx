import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { readChoice, saveChoices } from '@/lib/consent';
export function TrackingPreferences() {
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);
  const [gpc, setGpc] = useState(false);
  const show = () => { setAnalytics(readChoice('analytics') === 'granted'); setAds(readChoice('advertising') === 'granted'); setGpc((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true); setOpen(true); };
  const save = (a: boolean, d: boolean) => { saveChoices({ analytics: a ? 'granted' : 'denied', advertising: d ? 'granted' : 'denied' }); setOpen(false); };
  return <><Button variant="link" className="h-auto justify-start p-0 text-inherit" onClick={show}>Préférences de confidentialité</Button><Link to="/confidentialite">Confidentialité</Link><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>Préférences de confidentialité</DialogTitle><DialogDescription>Les cookies facultatifs servent à mesurer les visites et les résultats publicitaires. Votre choix peut être modifié à tout moment.</DialogDescription></DialogHeader>{gpc && <p className="text-sm">Le signal de confidentialité de votre navigateur interdit le suivi.</p>}<div className="space-y-4"><p className="flex justify-between text-sm">Nécessaires <span>Toujours actifs</span></p><label className="flex items-center justify-between gap-4 text-sm">Mesure d'audience — Google Analytics, Lovable<Switch disabled={gpc} checked={!gpc && analytics} onCheckedChange={setAnalytics} /></label><label className="flex items-center justify-between gap-4 text-sm">Publicité — Meta, Google et outils personnalisés<Switch disabled={gpc} checked={!gpc && ads} onCheckedChange={setAds} /></label></div><div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => save(false, false)}>Tout refuser</Button><Button variant="outline" disabled={gpc} onClick={() => save(true, true)}>Tout accepter</Button></div><Button onClick={() => save(analytics, ads)}>Enregistrer mes choix</Button><Link to="/confidentialite" className="text-sm underline">Politique de confidentialité</Link></DialogContent></Dialog></>;
}
