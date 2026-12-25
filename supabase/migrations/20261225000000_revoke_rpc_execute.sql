-- KAN-67: lock down EXECUTE on SECURITY DEFINER RPCs.
-- Postgres grants EXECUTE to PUBLIC by default, and Supabase also grants it to anon and
-- authenticated directly, so PostgREST exposed these functions through the publishable key.
-- Revoke from all three explicitly, then grant back only to the roles that call them.

-- Server-only: called through the admin client (service_role).
revoke execute on function insert_warning_and_count(uuid, uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function insert_warning_and_count(uuid, uuid, uuid, text) to service_role;

revoke execute on function search_profiles_by_embedding(vector, uuid, int, text)
  from public, anon, authenticated;
grant execute on function search_profiles_by_embedding(vector, uuid, int, text) to service_role;

-- Called as the signed-in user (feed, swipe) or via the admin client (Wingman, seed).
-- anon is not allowed: with auth.uid() = null the identity check in match_candidates
-- would let an unauthenticated caller pass any viewer uuid. For authenticated callers
-- auth.uid() is never null, so the existing `viewer <> auth.uid()` check applies.
revoke execute on function match_candidates(uuid, int) from public, anon;
grant execute on function match_candidates(uuid, int) to authenticated, service_role;

revoke execute on function record_swipe(uuid, text) from public, anon;
grant execute on function record_swipe(uuid, text) to authenticated, service_role;
