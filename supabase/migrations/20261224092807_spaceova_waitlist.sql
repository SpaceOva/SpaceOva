create table if not exists public.spaceova_waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  created_at timestamptz not null default now(),
  constraint spaceova_waitlist_name_length
    check (char_length(btrim(name)) between 1 and 80),
  constraint spaceova_waitlist_email_length
    check (char_length(email) between 5 and 254),
  constraint spaceova_waitlist_email_normalized
    check (email = lower(btrim(email)) and position('@' in email) > 1)
);

create unique index if not exists spaceova_waitlist_email_normalized_uidx
  on public.spaceova_waitlist (lower(btrim(email)));

alter table public.spaceova_waitlist enable row level security;

revoke all on table public.spaceova_waitlist from anon, authenticated;
grant insert (name, email) on table public.spaceova_waitlist to anon, authenticated;

drop policy if exists "Public can join SpaceOva waitlist" on public.spaceova_waitlist;
create policy "Public can join SpaceOva waitlist"
  on public.spaceova_waitlist
  for insert
  to anon, authenticated
  with check (
    char_length(btrim(name)) between 1 and 80
    and char_length(email) between 5 and 254
    and email = lower(btrim(email))
    and position('@' in email) > 1
  );
