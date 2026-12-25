-- KAN-74: shared rate limiter state. The in-memory Map per Vercel instance did not enforce
-- the configured limit across instances.

create table rate_limits (
  key          text        not null,
  window_start timestamptz not null,
  count        int         not null default 0,
  primary key (key, window_start)
);

-- RLS on and no policies: only the admin client (service_role) can touch the table.
alter table rate_limits enable row level security;

-- Fixed-window counter. Atomically increments the counter of the current window and
-- reports whether the call is within p_limit and, if not, how long until the window ends.
create or replace function rate_limit_hit(p_key text, p_window_ms int, p_limit int)
returns table (allowed boolean, retry_after_ms int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now_ms bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_start_ms bigint := (v_now_ms / p_window_ms) * p_window_ms;
  v_count int;
begin
  insert into rate_limits as r (key, window_start, count)
  values (p_key, to_timestamp(v_start_ms / 1000.0), 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_count;

  -- Opportunistic cleanup (~1% of calls): drop windows older than two days,
  -- which is longer than the longest bucket window (1 day).
  if random() < 0.01 then
    delete from rate_limits where window_start < now() - interval '2 days';
  end if;

  allowed := v_count <= p_limit;
  retry_after_ms := (v_start_ms + p_window_ms - v_now_ms)::int;
  return next;
end;
$$;

revoke execute on function rate_limit_hit(text, int, int) from public, anon, authenticated;
grant execute on function rate_limit_hit(text, int, int) to service_role;
