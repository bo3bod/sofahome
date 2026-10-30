ALTER TABLE public.products ADD COLUMN IF NOT EXISTS fabrics jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS bundle_ids jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS related_ids jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS delivery_note text NOT NULL DEFAULT '';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS store_address text;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS maps_query text;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS google_review_url text;

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name text NOT NULL,
  city text NOT NULL DEFAULT '',
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  quality int CHECK (quality BETWEEN 1 AND 5),
  value int CHECK (value BETWEEN 1 AND 5),
  title text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  recommend boolean NOT NULL DEFAULT true,
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read approved" ON public.reviews FOR SELECT USING (approved OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "public submit" ON public.reviews FOR INSERT TO anon, authenticated WITH CHECK (approved = false AND length(name) BETWEEN 1 AND 80 AND length(body) <= 2000 AND length(title) <= 150);
CREATE POLICY "admin update" ON public.reviews FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin delete" ON public.reviews FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX reviews_product_idx ON public.reviews(product_id);