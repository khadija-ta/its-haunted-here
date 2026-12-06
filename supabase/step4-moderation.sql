-- Step 4: moderator queue and reports.
-- Run AFTER setup.sql: Supabase dashboard > SQL Editor > New query > paste > Run.
-- Safe to run again, but run step5-reactions.sql again afterwards.

alter table public.stories add column if not exists reject_reason text;

-- One row each time someone reports a live story. Only that city's moderator can read them.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories (id) on delete cascade,
  reporter_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (story_id, reporter_id) -- one report per person per story
);

revoke all on public.reports from anon, authenticated;
grant select on public.reports to authenticated;
grant insert (story_id) on public.reports to authenticated;
alter table public.reports enable row level security;

drop policy if exists "Report a live story as yourself" on public.reports;
create policy "Report a live story as yourself" on public.reports
  for insert to authenticated
  with check (reporter_id = auth.uid() and exists (
    select 1 from public.stories s where s.id = story_id and s.status = 'live'));

drop policy if exists "Moderators read reports in their city" on public.reports;
create policy "Moderators read reports in their city" on public.reports
  for select to authenticated
  using (exists (
    select 1 from public.stories s where s.id = story_id and public.is_moderator(s.city)));

-- Approving and rejecting now goes through ONE checked function only.
revoke update (status) on public.stories from authenticated;
drop policy if exists "Moderators approve or reject in their city" on public.stories;

create or replace function public.moderate_story(p_story uuid, p_decision text, p_reason text default null)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  story_city text;
begin
  select s.city into story_city from public.stories s where s.id = p_story for update;
  if story_city is null or not public.is_moderator(story_city) then
    raise exception 'Only the moderator of this city can do that' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('live', 'rejected') then
    raise exception 'Decision must be live or rejected';
  end if;
  if p_decision = 'rejected' and coalesce(btrim(p_reason), '') = '' then
    raise exception 'A reason is needed to reject';
  end if;
  update public.stories s
    set status = p_decision,
        reject_reason = case when p_decision = 'rejected' then left(btrim(p_reason), 300) end
    where s.id = p_story;
  delete from public.reports r where r.story_id = p_story; -- decided, so clear its reports
end
$$;

revoke execute on function public.moderate_story(uuid, text, text) from public, anon;
grant execute on function public.moderate_story(uuid, text, text) to authenticated;
