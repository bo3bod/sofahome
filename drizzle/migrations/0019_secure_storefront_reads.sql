DROP POLICY "public read" ON public.settings;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.settings TO authenticated;
GRANT ALL ON public.settings TO service_role;
REVOKE SELECT ON public.settings FROM anon;
CREATE OR REPLACE FUNCTION public.storefront_settings()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT jsonb_build_object(
 'id',s.id,'store_name',s.store_name,'logo_url',s.logo_url,'whatsapp',s.whatsapp,
 'theme',s.theme,'buttons',s.buttons,'facebook',s.facebook,'instagram',s.instagram,
 'tiktok',s.tiktok,'youtube',s.youtube,'contact_email',s.contact_email,
 'store_address',s.store_address,'maps_query',s.maps_query,'google_review_url',s.google_review_url,
 'trust_title',s.trust_title,'trust_items',s.trust_items,'product_layout',s.product_layout,'categories',s.categories
 ) FROM public.settings s WHERE s.id = 1;
$$;
REVOKE ALL ON FUNCTION public.storefront_settings() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.storefront_settings() TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.storefront_settings() IS 'Public storefront projection: intentionally public contact email; no notification email, sound URL or internal review delay. Base settings table remains admin-only.';
ALTER POLICY "public read" ON public.offers TO anon, authenticated USING (active AND starts_at <= now() AND ends_at > now());
ALTER POLICY "public read" ON public.home_sections TO anon, authenticated USING (active);
ALTER POLICY "public read" ON public.sliders TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.home_sections h WHERE h.active AND h.type = 'slider' AND h.config->>'slider_id' = sliders.id::text));
GRANT SELECT ON public.offers, public.home_sections, public.sliders TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.offers, public.home_sections, public.sliders TO authenticated;
GRANT ALL ON public.offers, public.home_sections, public.sliders TO service_role;