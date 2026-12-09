-- Operation Christmas — make the time capsule a one-time, immutable submission.
-- Run this AFTER 001_initial_schema.sql in Supabase Dashboard > SQL Editor.
-- This migration does not delete existing messages. It stops if multiple rows
-- already exist, so you can review them rather than losing data automatically.

DO $$
BEGIN
  IF (SELECT count(*) FROM public.time_capsules) > 1 THEN
    RAISE EXCEPTION 'More than one time capsule already exists. Review existing rows before applying the one-capsule lock.';
  END IF;
END;
$$;

ALTER TABLE public.time_capsules
  ADD COLUMN IF NOT EXISTS singleton_id smallint;

UPDATE public.time_capsules
SET singleton_id = 1
WHERE singleton_id IS NULL;

ALTER TABLE public.time_capsules
  ALTER COLUMN singleton_id SET DEFAULT 1,
  ALTER COLUMN singleton_id SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'time_capsules_singleton_only'
      AND conrelid = 'public.time_capsules'::regclass
  ) THEN
    ALTER TABLE public.time_capsules
      ADD CONSTRAINT time_capsules_singleton_only CHECK (singleton_id = 1);
  END IF;
END;
$$;

CREATE UNIQUE INDEX IF NOT EXISTS time_capsules_singleton_id_uidx
  ON public.time_capsules (singleton_id);

-- Block row updates and deletes even if a future server-side code path is added.
CREATE OR REPLACE FUNCTION public.prevent_time_capsule_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Time capsule entries are immutable and cannot be edited or deleted.'
    USING ERRCODE = '55000';
END;
$$;

DROP TRIGGER IF EXISTS time_capsules_immutable ON public.time_capsules;
CREATE TRIGGER time_capsules_immutable
  BEFORE UPDATE OR DELETE ON public.time_capsules
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_time_capsule_mutation();

-- The Edge Function needs only to insert and read submission metadata.
-- Do not grant the browser anon/authenticated roles access to capsule records.
REVOKE ALL ON TABLE public.time_capsules FROM anon, authenticated;
REVOKE UPDATE, DELETE, TRUNCATE ON TABLE public.time_capsules FROM service_role;
GRANT SELECT, INSERT ON TABLE public.time_capsules TO service_role;
