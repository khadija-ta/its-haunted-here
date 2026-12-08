-- Step 7: moderators can delete any story in their own city (live, reported or old),
-- from the new "Live" tab in the Moderator queue.
-- Run AFTER step4 and step6: Supabase dashboard > SQL Editor > New query > paste > Run.
-- Safe to run again.
--
-- This adds a second rule next to step 6's "Delete your own story". A person may delete a
-- story if EITHER rule allows it:
--   - they wrote it (step 6), or
--   - they are the moderator of the story's city (this file).
-- So a moderator can never delete anything in the other city, and everyone else is still limited
-- to their own stories. Seed stories (no author) can only be deleted by that city's moderator.
-- (Step 6 already gave signed-in people the delete permission itself.)

grant delete on public.stories to authenticated;

drop policy if exists "Moderators delete stories in their city" on public.stories;
create policy "Moderators delete stories in their city" on public.stories
  for delete to authenticated using (public.is_moderator(city));
