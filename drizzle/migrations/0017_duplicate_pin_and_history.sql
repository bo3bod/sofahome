CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS public.document_print_history (
  kind text NOT NULL,
  order_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kind, order_id)
);
GRANT SELECT ON public.document_print_history TO authenticated;
GRANT ALL ON public.document_print_history TO service_role;
ALTER TABLE public.document_print_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read print history" ON public.document_print_history FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.duplicate_pin (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  pin_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.duplicate_pin TO service_role;
ALTER TABLE public.duplicate_pin ENABLE ROW LEVEL SECURITY;

INSERT INTO public.document_print_history(kind, order_id)
SELECT DISTINCT kind, order_id FROM public.documents WHERE order_id IS NOT NULL AND print_count > 0
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.documents_duplicate_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.order_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.document_print_history h WHERE h.kind = NEW.kind AND h.order_id = NEW.order_id) THEN
      NEW.print_count := GREATEST(COALESCE(NEW.print_count, 0), 1);
    END IF;
  ELSE
    IF NEW.print_count < OLD.print_count AND COALESCE(current_setting('app.dup_reset', true), '') <> 'on' THEN
      RAISE EXCEPTION 'Code secret requis pour retirer DUPLICATA';
    END IF;
  END IF;
  IF NEW.print_count > 0 AND NEW.order_id IS NOT NULL THEN
    INSERT INTO public.document_print_history(kind, order_id) VALUES (NEW.kind, NEW.order_id) ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS documents_duplicate_guard ON public.documents;
CREATE TRIGGER documents_duplicate_guard BEFORE INSERT OR UPDATE ON public.documents
FOR EACH ROW EXECUTE FUNCTION public.documents_duplicate_guard();

CREATE OR REPLACE FUNCTION public.has_duplicate_pin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(auth.uid(), 'admin') AND EXISTS (SELECT 1 FROM public.duplicate_pin);
$$;

CREATE OR REPLACE FUNCTION public.set_duplicate_pin(_new_pin text, _old_pin text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE h text;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Accès refusé'; END IF;
  IF _new_pin !~ '^[0-9]{4}$' THEN RAISE EXCEPTION 'Le code doit contenir 4 chiffres'; END IF;
  SELECT pin_hash INTO h FROM public.duplicate_pin WHERE id = 1;
  IF h IS NOT NULL AND (_old_pin IS NULL OR extensions.crypt(_old_pin, h) <> h) THEN
    RAISE EXCEPTION 'Ancien code incorrect';
  END IF;
  INSERT INTO public.duplicate_pin(id, pin_hash, updated_at) VALUES (1, extensions.crypt(_new_pin, extensions.gen_salt('bf')), now())
  ON CONFLICT (id) DO UPDATE SET pin_hash = EXCLUDED.pin_hash, updated_at = now();
END $$;

CREATE OR REPLACE FUNCTION public.reset_document_duplicate(_doc_id uuid, _pin text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE h text; d record;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Accès refusé'; END IF;
  SELECT pin_hash INTO h FROM public.duplicate_pin WHERE id = 1;
  IF h IS NULL THEN RAISE EXCEPTION 'Aucun code secret défini'; END IF;
  IF _pin IS NULL OR extensions.crypt(_pin, h) <> h THEN RAISE EXCEPTION 'Code secret incorrect'; END IF;
  SELECT id, kind, order_id INTO d FROM public.documents WHERE id = _doc_id;
  IF d.id IS NULL THEN RAISE EXCEPTION 'Document introuvable'; END IF;
  IF d.order_id IS NOT NULL THEN
    DELETE FROM public.document_print_history WHERE kind = d.kind AND order_id = d.order_id;
  END IF;
  PERFORM set_config('app.dup_reset', 'on', true);
  UPDATE public.documents SET print_count = 0 WHERE id = _doc_id;
  PERFORM set_config('app.dup_reset', '', true);
END $$;

REVOKE ALL ON FUNCTION public.set_duplicate_pin(text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reset_document_duplicate(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.has_duplicate_pin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_duplicate_pin(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reset_document_duplicate(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_duplicate_pin() TO authenticated;