ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS delivered_at timestamptz;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS review_delay_minutes int NOT NULL DEFAULT 60;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS photos jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS order_id uuid;
CREATE OR REPLACE FUNCTION public.set_delivered_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status = 'delivered' AND (OLD.status IS DISTINCT FROM 'delivered') THEN NEW.delivered_at := now();
  ELSIF NEW.status <> 'delivered' THEN NEW.delivered_at := NULL; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_orders_delivered_at ON public.orders;
CREATE TRIGGER trg_orders_delivered_at BEFORE UPDATE OF status ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_delivered_at();