ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS order_id uuid;
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS print_count integer NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS documents_order_id_idx ON public.documents(order_id);