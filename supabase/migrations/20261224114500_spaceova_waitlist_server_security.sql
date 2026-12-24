create table if not exists public.spaceova_waitlist_rate_limits (
  ip_hash text not null check (length(ip_hash) = 64),
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count between 0 and 5),
  primary key (ip_hash, window_start)
);

create index if not exists spaceova_waitlist_rate_limits_window_idx
  on public.spaceova_waitlist_rate_limits (window_start);

alter table public.spaceova_waitlist_rate_limits enable row level security;
revoke all on public.spaceova_waitlist_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.spaceova_waitlist_rate_limits to service_role;

create or replace function public.consume_spaceova_waitlist_limit(
  p_ip_hash text,
  p_limit integer default 5,
  p_window_seconds integer default 900
)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_bucket timestamptz;
  v_count integer;
begin
  if p_ip_hash is null or length(p_ip_hash) <> 64
     or p_limit < 1 or p_limit > 20
     or p_window_seconds < 60 or p_window_seconds > 86400 then
    return false;
  end if;

  v_bucket := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );

  insert into public.spaceova_waitlist_rate_limits (
    ip_hash, window_start, request_count
  )
  values (p_ip_hash, v_bucket, 1)
  on conflict (ip_hash, window_start)
  do update set
    request_count = public.spaceova_waitlist_rate_limits.request_count + 1
  where public.spaceova_waitlist_rate_limits.request_count < p_limit
  returning request_count into v_count;

  delete from public.spaceova_waitlist_rate_limits
  where window_start < now() - interval '48 hours';

  return v_count is not null;
end;
$$;

revoke all on function public.consume_spaceova_waitlist_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_spaceova_waitlist_limit(text, integer, integer)
  to service_role;

alter table public.spaceova_waitlist enable row level security;
revoke all on public.spaceova_waitlist from public, anon, authenticated;
grant insert (name, email) on public.spaceova_waitlist to service_role;

drop policy if exists "Public can join SpaceOva waitlist"
  on public.spaceova_waitlist;
