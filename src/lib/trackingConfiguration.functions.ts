import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

// Measurement IDs are public tag destinations, not provider access credentials.
// Only an authorized administrator may copy the saved destination into settings.
export const applySavedTrackingConfiguration = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (roleError || !admin) throw new Error('Accès administrateur requis.');
    const measurement = process.env['GOOGLE_ANALYTICS_MEASUREMENT_ID']?.trim().toUpperCase();
    if (!measurement || !/^G-[A-Z0-9]{4,20}$/.test(measurement)) throw new Error('Le secret GA4 est absent ou invalide.');
    const { error } = await (context.supabase as any).from('tracking_settings').update({ ga4_id: measurement, meta_id: '1697203535474283', updated_at: new Date().toISOString() }).eq('id', 1);
    if (error) throw new Error('Enregistrement des identifiants impossible.');
    return { saved: true };
  });