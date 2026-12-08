-- 029: Sign the welcome webhook with a shared secret
--
-- api/welcome.ts now refuses requests without x-supabase-webhook-secret (fail closed).
-- The trigger reads the secret from Vault (welcome_webhook_secret), never from git,
-- and must equal SUPABASE_WEBHOOK_SECRET in Vercel. Without the Vault entry (staging)
-- the call goes out unsigned and the endpoint rejects it, so no welcome mail.
-- The signup or confirmation must never fail because of this: errors are swallowed.

CREATE OR REPLACE FUNCTION public.send_welcome_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_secret text;
BEGIN
  -- Only fire when email_confirmed_at transitions from NULL to a value
  IF OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL THEN
    SELECT decrypted_secret INTO v_secret
      FROM vault.decrypted_secrets WHERE name = 'welcome_webhook_secret' LIMIT 1;
    PERFORM net.http_post(
      url := 'https://drive-de.vercel.app/api/welcome',
      headers := jsonb_strip_nulls(jsonb_build_object(
        'Content-Type', 'application/json',
        'x-supabase-webhook-secret', v_secret
      )),
      body := jsonb_build_object(
        'type', 'UPDATE',
        'table', 'users',
        'schema', 'auth',
        'record', jsonb_build_object(
          'id', NEW.id,
          'email', NEW.email,
          'raw_user_meta_data', NEW.raw_user_meta_data
        )
      )
    );
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '[welcome_email] Failed to call webhook: %', SQLSTATE;  -- never the secret
  RETURN NEW;
END;
$function$;
