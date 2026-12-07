-- 027: In-app feedback (why_not, in_use, pre_expiry, paid_checkin)
--
-- Four one-shot prompts in the app. Stored here, not in PostHog, because most
-- visitors never give analytics consent. One row per user and kind: an answer
-- or a dismissal (dismissed = true, no content). Clients may only INSERT their
-- own rows (user_id comes from the column default, clients cannot set it) and
-- erase them through delete_my_feedback(); no client can read any row.
-- feedback_done on profiles_secure mirrors which kinds are settled, so the app
-- learns it with the profile it already loads and the prompt follows the
-- account across devices.

CREATE TABLE IF NOT EXISTS public.feedback (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL CHECK (kind IN ('why_not', 'in_use', 'pre_expiry', 'paid_checkin')),
  dismissed   BOOLEAN NOT NULL DEFAULT false,
  reason      TEXT,
  rating      SMALLINT CHECK (rating BETWEEN 1 AND 5),
  message     TEXT CHECK (message IS NULL OR char_length(btrim(message)) BETWEEN 1 AND 1000),
  context     JSONB NOT NULL DEFAULT '{}'::jsonb
              CHECK (jsonb_typeof(context) = 'object' AND octet_length(context::text) <= 2048),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT feedback_one_per_kind UNIQUE (user_id, kind),
  CONSTRAINT feedback_reason_per_kind CHECK (
    reason IS NULL
    OR (kind = 'why_not' AND reason IN ('too_expensive', 'not_useful_enough', 'exam_done', 'just_looking', 'other'))
    OR (kind = 'paid_checkin' AND reason IN ('exam_soon', 'lessons_helpful', 'exam_scenarios', 'cost_tracking', 'other'))
  ),
  CONSTRAINT feedback_rating_only_in_use CHECK (rating IS NULL OR kind = 'in_use'),
  CONSTRAINT feedback_dismissed_is_empty CHECK (NOT dismissed OR (reason IS NULL AND rating IS NULL AND message IS NULL)),
  CONSTRAINT feedback_answer_has_content CHECK (dismissed OR reason IS NOT NULL OR rating IS NOT NULL OR message IS NOT NULL)
);

-- Supabase's default privileges grant everything on new public tables; start from nothing.
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.feedback FROM anon, authenticated;
-- Column-level: id, user_id and created_at always come from their defaults.
GRANT INSERT (kind, dismissed, reason, rating, message, context) ON public.feedback TO authenticated;

DROP POLICY IF EXISTS "Users can insert their own feedback" ON public.feedback;
CREATE POLICY "Users can insert their own feedback" ON public.feedback
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- Which kinds are settled, readable with the profile the app already loads.
ALTER TABLE public.profiles_secure
  ADD COLUMN IF NOT EXISTS feedback_done TEXT[] NOT NULL DEFAULT '{}';

CREATE OR REPLACE FUNCTION public.record_feedback_done()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles_secure
  SET feedback_done = array_append(feedback_done, NEW.kind)
  WHERE id = NEW.user_id
    AND NOT (NEW.kind = ANY (feedback_done));
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_record_feedback_done ON public.feedback;
CREATE TRIGGER trg_record_feedback_done
  AFTER INSERT ON public.feedback
  FOR EACH ROW EXECUTE FUNCTION public.record_feedback_done();

-- GDPR erasure runs from the client (resetAllDataFromCloud). A plain DELETE would
-- need SELECT rights, which clients must not have, so erase through this.
CREATE OR REPLACE FUNCTION public.delete_my_feedback()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.feedback WHERE user_id = auth.uid();
$$;

REVOKE ALL ON FUNCTION public.delete_my_feedback() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.delete_my_feedback() TO authenticated;
