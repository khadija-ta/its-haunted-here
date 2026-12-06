-- Step 5: upvote, "me too", save, and reports with a reason.
-- Run AFTER step4-moderation.sql: Supabase dashboard > SQL Editor > New query > paste > Run.
-- Safe to run again. (If you ever re-run step 4, run this file again after it.)

-- ---------- Votes ----------
-- The primary key means one upvote and one "me too" per person per story.
create table if not exists public.votes (
  story_id uuid not null references public.stories (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('up', 'metoo')),
  created_at timestamptz not null default now(),
  primary key (story_id, user_id, kind)
);

-- Public totals live on the story, so nobody needs to see who voted.
alter table public.stories add column if not exists upvote_count integer not null default 0;
alter table public.stories add column if not exists metoo_count integer not null default 0;

create or replace function public.count_vote() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v public.votes;
  step integer;
begin
  if tg_op = 'INSERT' then v := new; step := 1; else v := old; step := -1; end if;
  update public.stories set
    upvote_count = upvote_count + case when v.kind = 'up' then step else 0 end,
    metoo_count = metoo_count + case when v.kind = 'metoo' then step else 0 end
  where id = v.story_id;
  return null;
end
$$;

drop trigger if exists votes_counted on public.votes;
create trigger votes_counted after insert or delete on public.votes
  for each row execute function public.count_vote();

update public.stories s set
  upvote_count = (select count(*) from public.votes v where v.story_id = s.id and v.kind = 'up'),
  metoo_count = (select count(*) from public.votes v where v.story_id = s.id and v.kind = 'metoo');

revoke all on public.votes from anon, authenticated;
grant select, delete on public.votes to authenticated;
grant insert (story_id, kind) on public.votes to authenticated;
alter table public.votes enable row level security;

drop policy if exists "See your own votes" on public.votes;
create policy "See your own votes" on public.votes
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "Vote on a live story as yourself" on public.votes;
create policy "Vote on a live story as yourself" on public.votes
  for insert to authenticated
  with check (user_id = auth.uid() and exists (
    select 1 from public.stories s
    where s.id = story_id and s.status = 'live' and (kind = 'up' or s.type = 'encounter')));
drop policy if exists "Remove your own vote" on public.votes;
create policy "Remove your own vote" on public.votes
  for delete to authenticated using (user_id = auth.uid());

-- ---------- Saved stories (private) ----------
create table if not exists public.saves (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  story_id uuid not null references public.stories (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, story_id)
);

revoke all on public.saves from anon, authenticated;
grant select, delete on public.saves to authenticated;
grant insert (story_id) on public.saves to authenticated;
alter table public.saves enable row level security;

drop policy if exists "See your own saves" on public.saves;
create policy "See your own saves" on public.saves
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "Save a live story for yourself" on public.saves;
create policy "Save a live story for yourself" on public.saves
  for insert to authenticated
  with check (user_id = auth.uid() and exists (
    select 1 from public.stories s where s.id = story_id and s.status = 'live'));
drop policy if exists "Remove your own save" on public.saves;
create policy "Remove your own save" on public.saves
  for delete to authenticated using (user_id = auth.uid());

-- ---------- Reports: reason, and only once per person ----------
alter table public.reports add column if not exists reason text check (char_length(reason) <= 300);
-- Decided reports are kept (marked resolved), so the same person can't report again.
alter table public.reports add column if not exists resolved_at timestamptz;
grant insert (story_id, reason) on public.reports to authenticated;

drop policy if exists "Report a live story as yourself" on public.reports;
create policy "Report a live story as yourself" on public.reports
  for insert to authenticated
  with check (reporter_id = auth.uid()
    and coalesce(btrim(reason), '') <> ''
    and exists (select 1 from public.stories s where s.id = story_id and s.status = 'live'));

drop policy if exists "See your own reports" on public.reports;
create policy "See your own reports" on public.reports
  for select to authenticated using (reporter_id = auth.uid());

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
  update public.reports r set resolved_at = now() where r.story_id = p_story and r.resolved_at is null;
end
$$;
