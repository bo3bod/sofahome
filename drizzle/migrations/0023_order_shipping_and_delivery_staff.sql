ALTER TABLE public.orders ADD COLUMN shipping numeric NOT NULL DEFAULT 0;

ALTER TABLE public.documents
  ADD COLUMN driver_name text NOT NULL DEFAULT '',
  ADD COLUMN driver_phone text NOT NULL DEFAULT '',
  ADD COLUMN sales_name text NOT NULL DEFAULT '',
  ADD COLUMN sales_phone text NOT NULL DEFAULT '';

CREATE TABLE public.staff_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('livreur', 'commercial')),
  name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_members TO authenticated;
GRANT ALL ON public.staff_members TO service_role;

ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin staff members" ON public.staff_members
  FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));