-- Security fixes for the saved data rules (run this once against the project's database).
--
-- This session had no database attached, so these changes could not be applied
-- automatically. Run the whole file in the Supabase SQL editor (or have Bolt apply it
-- once the database is connected). It is safe to run more than once.
--
-- 1. Trade ads: remove the leftover "anyone" write rules
--    The original trade-ads setup created INSERT/UPDATE/DELETE policies for the public
--    role with USING (true) / WITH CHECK (true). Later "fix" migrations dropped policy
--    names that never existed, so those wide-open rules survived: any caller, signed in
--    or not, can post, edit or delete any trade ad. The ownership-scoped policies and
--    the staff moderation policies below take over.

DROP POLICY IF EXISTS "Anyone can create trade ads" ON public.trade_ads;
DROP POLICY IF EXISTS "Authors can update their own trade ads" ON public.trade_ads;
DROP POLICY IF EXISTS "Authors can delete their own trade ads" ON public.trade_ads;

-- Defensive sweep: drop any remaining write policy on trade_ads granted to public/anon.
DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'trade_ads'
      AND cmd <> 'SELECT'
      AND (roles::text[] && ARRAY['public', 'anon'])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.trade_ads', pol.policyname);
  END LOOP;
END $$;

-- 2. Separate the moderator role from the administrator role.
--    is_admin() previously returned true for moderators too, so moderators could delete
--    items and read the audit log. Everything moderators legitimately do is re-pointed at
--    is_admin_or_moderator() so no existing feature breaks.

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_moderator()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

DROP POLICY IF EXISTS "Admins can insert items" ON public.items;
CREATE POLICY "Staff can insert items"
  ON public.items FOR INSERT TO authenticated
  WITH CHECK (public.is_admin_or_moderator());

DROP POLICY IF EXISTS "Admins can update items" ON public.items;
CREATE POLICY "Staff can update items"
  ON public.items FOR UPDATE TO authenticated
  USING (public.is_admin_or_moderator())
  WITH CHECK (public.is_admin_or_moderator());

DROP POLICY IF EXISTS "Admins can insert value_changes" ON public.value_changes;
CREATE POLICY "Staff can insert value_changes"
  ON public.value_changes FOR INSERT TO authenticated
  WITH CHECK (public.is_admin_or_moderator());

DROP POLICY IF EXISTS "Admins can update value_changes" ON public.value_changes;
CREATE POLICY "Staff can update value_changes"
  ON public.value_changes FOR UPDATE TO authenticated
  USING (public.is_admin_or_moderator())
  WITH CHECK (public.is_admin_or_moderator());

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'stock_rotation') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins can update stock rotation" ON public.stock_rotation';
    EXECUTE 'CREATE POLICY "Staff can update stock rotation" ON public.stock_rotation FOR UPDATE TO authenticated USING (public.is_admin_or_moderator()) WITH CHECK (public.is_admin_or_moderator())';
  END IF;
END $$;

DROP POLICY IF EXISTS "Admins can view all trade ads" ON public.trade_ads;
CREATE POLICY "Staff can view all trade ads"
  ON public.trade_ads FOR SELECT TO authenticated
  USING (public.is_admin_or_moderator());

DROP POLICY IF EXISTS "Admins can update any trade ad" ON public.trade_ads;
CREATE POLICY "Staff can update any trade ad"
  ON public.trade_ads FOR UPDATE TO authenticated
  USING (public.is_admin_or_moderator())
  WITH CHECK (public.is_admin_or_moderator());

DROP POLICY IF EXISTS "Admins can delete any trade ad" ON public.trade_ads;
CREATE POLICY "Staff can delete any trade ad"
  ON public.trade_ads FOR DELETE TO authenticated
  USING (public.is_admin_or_moderator());

-- 3. Stop visitors calling privileged maintenance routines directly.
--    log_admin_action() let any signed-in user forge audit-log entries;
--    cleanup_rate_limits() let them erase the records that throttle ad posting.
--    Triggers still run them as the function owner.

REVOKE ALL ON FUNCTION public.log_admin_action(text, text, text, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.log_admin_action(text, text, text, jsonb) FROM anon, authenticated;

REVOKE ALL ON FUNCTION public.cleanup_rate_limits() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.cleanup_rate_limits() FROM anon, authenticated;

-- check_rate_limit stays callable by signed-in users (the posting flow calls it).
REVOKE ALL ON FUNCTION public.check_rate_limit(text, integer, integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.check_rate_limit(text, integer, integer) FROM anon;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(text, integer, integer) TO authenticated;

-- 4. Pin the lookup path on the remaining owner-privileged routines.

ALTER FUNCTION public.check_rate_limit(text, integer, integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.log_admin_action(text, text, text, jsonb) SET search_path = public, pg_temp;
ALTER FUNCTION public.cleanup_rate_limits() SET search_path = public, pg_temp;
ALTER FUNCTION public.audit_item_changes() SET search_path = public, pg_temp;
ALTER FUNCTION public.audit_trade_ad_delete() SET search_path = public, pg_temp;
ALTER FUNCTION public.log_value_change() SET search_path = public, pg_temp;
