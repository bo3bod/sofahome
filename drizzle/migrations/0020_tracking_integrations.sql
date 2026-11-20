CREATE TABLE public.tracking_settings (
 id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
 meta_id text NOT NULL DEFAULT '' CHECK (meta_id = '' OR meta_id ~ '^[0-9]{5,25}$'),
 meta_enabled boolean NOT NULL DEFAULT false,
 ga4_id text NOT NULL DEFAULT '' CHECK (ga4_id = '' OR ga4_id ~ '^G-[A-Z0-9]{4,20}$'),
 ga4_enabled boolean NOT NULL DEFAULT false,
 gtm_id text NOT NULL DEFAULT '' CHECK (gtm_id = '' OR gtm_id ~ '^GTM-[A-Z0-9]{4,20}$'),
 gtm_enabled boolean NOT NULL DEFAULT false,
 custom_head text NOT NULL DEFAULT '',
 custom_body text NOT NULL DEFAULT '',
 custom_enabled boolean NOT NULL DEFAULT false,
 test_mode boolean NOT NULL DEFAULT true,
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (NOT (gtm_enabled AND (meta_enabled OR ga4_enabled))),
 CHECK (NOT meta_enabled OR meta_id <> ''),
 CHECK (NOT ga4_enabled OR ga4_id <> ''),
 CHECK (NOT gtm_enabled OR gtm_id <> '')
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tracking_settings TO authenticated;
GRANT ALL ON public.tracking_settings TO service_role;
ALTER TABLE public.tracking_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin tracking settings" ON public.tracking_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE FUNCTION public.validate_tracking_scripts() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF length(NEW.custom_head) > 10000 OR length(NEW.custom_body) > 10000 THEN RAISE EXCEPTION 'Tracking code too long'; END IF;
 IF regexp_replace(NEW.custom_head || NEW.custom_body, '<script src="https://(www[.]clarity[.]ms/tag/[a-zA-Z0-9]+|static[.]hotjar[.]com/c/hotjar-[0-9]+[.]js[?]sv=[0-9]+)"( async)?></script>|[[:space:]]', '', 'g') <> '' THEN
 RAISE EXCEPTION 'Only approved HTTPS external tracking script tags are allowed'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER tracking_scripts_guard BEFORE INSERT OR UPDATE ON public.tracking_settings FOR EACH ROW EXECUTE FUNCTION public.validate_tracking_scripts();
CREATE FUNCTION public.storefront_tracking_settings() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT jsonb_build_object('meta_id', meta_id, 'meta_enabled', meta_enabled, 'ga4_id', ga4_id, 'ga4_enabled', ga4_enabled, 'gtm_id', gtm_id, 'gtm_enabled', gtm_enabled, 'custom_head', CASE WHEN custom_enabled THEN custom_head ELSE '' END, 'custom_body', CASE WHEN custom_enabled THEN custom_body ELSE '' END, 'custom_enabled', custom_enabled, 'test_mode', test_mode) FROM public.tracking_settings WHERE id = 1;
$$;
REVOKE ALL ON FUNCTION public.storefront_tracking_settings() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.storefront_tracking_settings() TO anon, authenticated, service_role;