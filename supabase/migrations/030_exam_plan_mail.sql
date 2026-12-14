-- 030: Exam plan mail (weekly plan + 7d/1d reminders) and marketing consent
--
-- Adds the server columns the exam-plan card needs and fixes two blockers:
--
--   1. profiles_secure.email was only written at account creation (010), so an
--      anonymous user who adds an email later never got one and every drip query
--      (p.email IS NOT NULL) skipped them. A trigger on auth.users now copies the
--      confirmed email over, plus an idempotent backfill.
--   2. The exam date lived only in the browser store. exam_date is now a column.
--
-- Consent columns are timestamps set by the server: a client may opt in (NULL to a
-- value, stamped with now(), its own timestamp is ignored) or opt out (value to NULL),
-- never move an existing stamp. Service-role calls, SECURITY DEFINER triggers and
-- pg_cron carry no client role and pass through untouched.
--
--   exam_date            : practical exam date, 2024-01-01 .. 2035-12-31
--   exam_mail_opt_in_at  : weekly plan + 7d/1d reminders (api/drip.ts exam campaigns)
--   marketing_opt_in_at  : sales mails (day7_upsell); trial_ending is a service notice and
--                          day3_nudge stays ungated
--
-- email_log (019) needs nothing: campaign is free text, UNIQUE (email, campaign),
-- timestamp column is sent_at. Weekly/reminder campaigns use per-period keys such as
-- exam_plan_2026-W51 and exam_reminder_d7_2027-01-15.
-- RLS: the existing "manage own" policies on profiles_secure already cover writes.

ALTER TABLE public.profiles_secure
  ADD COLUMN IF NOT EXISTS exam_date date NULL,
  ADD COLUMN IF NOT EXISTS exam_mail_opt_in_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS marketing_opt_in_at timestamptz NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_secure_exam_date_range'
      AND conrelid = 'public.profiles_secure'::regclass
  ) THEN
    ALTER TABLE public.profiles_secure
      ADD CONSTRAINT profiles_secure_exam_date_range
      CHECK (exam_date BETWEEN DATE '2024-01-01' AND DATE '2035-12-31');
  END IF;
END $$;

-- Consent stamps are server-owned.
CREATE OR REPLACE FUNCTION public.protect_opt_ins()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  client_role text := coalesce(auth.jwt() ->> 'role', '');
BEGIN
  IF client_role NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.exam_mail_opt_in_at IS NOT NULL THEN NEW.exam_mail_opt_in_at := now(); END IF;
    IF NEW.marketing_opt_in_at IS NOT NULL THEN NEW.marketing_opt_in_at := now(); END IF;
    RETURN NEW;
  END IF;

  -- UPDATE from a client: NULL stays NULL (opt-out), NULL -> value is stamped now(),
  -- value -> other value keeps the original stamp.
  IF NEW.exam_mail_opt_in_at IS NOT NULL THEN
    NEW.exam_mail_opt_in_at := coalesce(OLD.exam_mail_opt_in_at, now());
  END IF;
  IF NEW.marketing_opt_in_at IS NOT NULL THEN
    NEW.marketing_opt_in_at := coalesce(OLD.marketing_opt_in_at, now());
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_opt_ins ON public.profiles_secure;
CREATE TRIGGER protect_opt_ins
  BEFORE INSERT OR UPDATE ON public.profiles_secure
  FOR EACH ROW EXECUTE FUNCTION public.protect_opt_ins();

-- Blocker 1: copy the confirmed email onto profiles_secure (lowercase, as email_log expects).
CREATE OR REPLACE FUNCTION public.sync_profile_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND NEW.email IS NOT NULL THEN
    UPDATE public.profiles_secure
       SET email = lower(NEW.email)
     WHERE id = NEW.id
       AND email IS DISTINCT FROM lower(NEW.email);
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '[sync_profile_email] failed: %', SQLERRM;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_email_synced ON auth.users;
CREATE TRIGGER on_auth_user_email_synced
  AFTER UPDATE OF email, email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_email();

-- Backfill: confirmed users whose profile email is missing or differs.
UPDATE public.profiles_secure p
   SET email = lower(u.email)
  FROM auth.users u
 WHERE u.id = p.id
   AND u.email IS NOT NULL
   AND u.email_confirmed_at IS NOT NULL
   AND p.email IS DISTINCT FROM lower(u.email)
   -- email is UNIQUE: skip the rare row whose address another profile already holds
   AND NOT EXISTS (SELECT 1 FROM public.profiles_secure o WHERE o.email = lower(u.email) AND o.id <> p.id);
