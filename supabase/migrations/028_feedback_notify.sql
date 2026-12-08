-- 028: Email the founder when a feedback answer arrives
--
-- AFTER INSERT on public.feedback (answers only, never dismissals) queues a pg_net
-- POST with just the row id to the feedback-notify edge function. URL and shared
-- secret live in Vault (feedback_notify_url, feedback_notify_secret), never in git.
-- Either missing: silent no-op. Any error is swallowed: the insert must never fail
-- because of a notification. The edge function claims the row through
-- claim_feedback_notification() (service_role only), which sets notified_at once
-- and caps mail at 20 per hour. Capped rows keep notified_at NULL and show up as
-- "unnotified" in growth-collect.

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

ALTER TABLE public.feedback ADD COLUMN IF NOT EXISTS notified_at TIMESTAMPTZ;
-- No grant change: authenticated keeps column-level INSERT on the 027 columns only,
-- so clients cannot set notified_at.

CREATE INDEX IF NOT EXISTS feedback_notified_at_idx
  ON public.feedback (notified_at) WHERE notified_at IS NOT NULL;

CREATE OR REPLACE FUNCTION public.notify_feedback_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_url    text;
  v_secret text;
BEGIN
  BEGIN
    SELECT decrypted_secret INTO v_url
      FROM vault.decrypted_secrets WHERE name = 'feedback_notify_url' LIMIT 1;
    SELECT decrypted_secret INTO v_secret
      FROM vault.decrypted_secrets WHERE name = 'feedback_notify_secret' LIMIT 1;
    IF coalesce(v_url, '') = '' OR coalesce(v_secret, '') = '' THEN
      RETURN NULL;
    END IF;
    PERFORM net.http_post(
      url                  := v_url,
      body                 := jsonb_build_object('id', NEW.id),
      headers              := jsonb_build_object('Content-Type', 'application/json',
                                                 'x-feedback-secret', v_secret),
      timeout_milliseconds := 5000
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'feedback notify skipped: %', SQLSTATE;  -- never the secret
  END;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.notify_feedback_insert() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS trg_feedback_notify ON public.feedback;
CREATE TRIGGER trg_feedback_notify
  AFTER INSERT ON public.feedback
  FOR EACH ROW
  WHEN (NOT NEW.dismissed)
  EXECUTE FUNCTION public.notify_feedback_insert();

CREATE OR REPLACE FUNCTION public.claim_feedback_notification(p_id uuid)
RETURNS TABLE (
  id           uuid,
  kind         text,
  reason       text,
  rating       smallint,
  message      text,
  user_prefix  text,
  is_anonymous boolean,
  own_traffic  boolean,
  ctx_trigger  text,
  trial_state  text,
  plan         text,
  exam_month   text,
  created_at   timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
#variable_conflict use_column
BEGIN
  -- serialize claims so the hourly cap cannot be raced
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('claim_feedback_notification'));
  IF (SELECT count(*) FROM public.feedback f
       WHERE f.notified_at > now() - interval '1 hour') >= 20 THEN
    RETURN;
  END IF;
  RETURN QUERY
  WITH c AS (
    UPDATE public.feedback f
       SET notified_at = now()
     WHERE f.id = p_id AND f.notified_at IS NULL AND NOT f.dismissed
    RETURNING f.*
  )
  SELECT c.id, c.kind, c.reason, c.rating, c.message,
         left(c.user_id::text, 8),
         u.is_anonymous,
         (coalesce(c.context->>'own_traffic', '') = 'true'
          OR coalesce(u.raw_user_meta_data->>'own_traffic', '') = 'true'),
         left(c.context->>'trigger', 40),
         left(c.context->>'trial_state', 40),
         left(c.context->>'plan', 40),
         left(c.context->>'exam_month', 40),
         c.created_at
    FROM c LEFT JOIN auth.users u ON u.id = c.user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_feedback_notification(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_feedback_notification(uuid) TO service_role;
