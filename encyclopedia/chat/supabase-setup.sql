-- =====================================================================
-- FORTE EA world chat: database setup for a free Supabase project.
-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- Then turn on Authentication > Sign In / Providers > Anonymous sign-ins.
-- =====================================================================

-- Messages: public rooms ("world", "c:<country-id>") and private chats
-- ("dm:<user-id>:<user-id>", the two ids sorted).
create table if not exists public.chat_messages (
  id          bigint generated always as identity primary key,
  room        text not null check (char_length(room) between 1 and 90),
  user_id     uuid not null default auth.uid(),
  name        text not null check (char_length(name) between 1 and 30),
  country     text not null check (char_length(country) between 1 and 60),
  lang        text not null default 'en' check (char_length(lang) between 2 and 8),
  body        text not null check (char_length(body) between 1 and 500),
  created_at  timestamptz not null default now()
);
create index if not exists chat_messages_room_time on public.chat_messages (room, created_at desc);

-- Reports from visitors, read by you in the dashboard (Table Editor).
create table if not exists public.chat_reports (
  id            bigint generated always as identity primary key,
  message_id    bigint references public.chat_messages(id) on delete set null,
  reported_user uuid,
  reason        text check (char_length(reason) <= 300),
  reporter      uuid not null default auth.uid(),
  created_at    timestamptz not null default now()
);

-- Banned visitors: add a user id here to stop them posting.
create table if not exists public.chat_bans (
  user_id    uuid primary key,
  note       text,
  created_at timestamptz not null default now()
);

alter table public.chat_messages enable row level security;
alter table public.chat_reports  enable row level security;
alter table public.chat_bans     enable row level security;

-- Reading: public rooms for every signed-in visitor, private chats only
-- for the two people in them.
drop policy if exists "read rooms" on public.chat_messages;
create policy "read rooms" on public.chat_messages for select to authenticated
  using (room not like 'dm:%' or position(auth.uid()::text in room) > 0);

-- Writing: only as yourself, only into rooms you may read, and not if banned.
drop policy if exists "post as yourself" on public.chat_messages;
create policy "post as yourself" on public.chat_messages for insert to authenticated
  with check (
    user_id = auth.uid()
    and (room not like 'dm:%' or position(auth.uid()::text in room) > 0)
    and not exists (select 1 from public.chat_bans b where b.user_id = auth.uid())
  );

-- Reports: anyone signed in may file one; nobody can read them from the site.
drop policy if exists "file a report" on public.chat_reports;
create policy "file a report" on public.chat_reports for insert to authenticated
  with check (reporter = auth.uid());

-- Slow down floods: at most 6 messages in any 15 seconds per visitor.
create or replace function public.chat_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.chat_messages
      where user_id = new.user_id and created_at > now() - interval '15 seconds') >= 6 then
    raise exception 'Please slow down a little.';
  end if;
  return new;
end $$;
drop trigger if exists chat_rate_limit on public.chat_messages;
create trigger chat_rate_limit before insert on public.chat_messages
  for each row execute function public.chat_rate_limit();

-- Live updates for new messages.
do $$ begin
  alter publication supabase_realtime add table public.chat_messages;
exception when duplicate_object then null; end $$;

-- Optional clean-up: delete messages older than 7 days.
-- In Supabase, turn on the pg_cron extension (Database > Extensions), then run:
--   select cron.schedule('chat-cleanup', '0 3 * * *',
--     $$delete from public.chat_messages where created_at < now() - interval '7 days'$$);
