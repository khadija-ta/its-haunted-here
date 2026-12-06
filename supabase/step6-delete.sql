-- Step 6: let people delete their own stories (the three-dot menu on Profile).
-- Run AFTER setup.sql and step4/step5: Supabase dashboard > SQL Editor > New query > paste > Run.
-- Safe to run again.
--
-- Two locks, both in the database (the website's buttons are not the real protection):
--   1. Permission: signed-in people may delete from stories at all (visitors may not).
--   2. Row rule: ...but only rows where author_id is their own id.
-- That means: no deleting other people's stories (moderators included), no deleting
-- seed stories (they have no author), no deleting while signed out.
-- Votes, saves and reports on a deleted story are removed with it ("on delete cascade").

grant delete on public.stories to authenticated;

drop policy if exists "Delete your own story" on public.stories;
create policy "Delete your own story" on public.stories
  for delete to authenticated using (author_id = auth.uid());
