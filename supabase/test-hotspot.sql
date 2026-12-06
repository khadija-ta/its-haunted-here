-- For testing the hotspot glow: 3 [Placeholder] encounters about 50-80 m apart in Ann Arbor.
-- Run: Supabase dashboard > SQL Editor > New query > paste > Run. Safe to run again.
-- Needs setup.sql and seed-placeholders.sql to have been run first.

delete from public.stories where author_id is null and title like '[Placeholder] Hotspot test%';

insert into public.stories
  (author_id, city, type, title, body, lat, lon, place_name, place_type, time_of_day, tags, status)
values
  (null, 'ann-arbor', 'encounter', '[Placeholder] Hotspot test one near Placeholder Corner',
   '[Placeholder] Test story for the hotspot glow. Delete me.',
   42.27900, -83.74330, 'Placeholder Corner', 'Street / road', 'Night', array['cold'], 'live'),
  (null, 'ann-arbor', 'encounter', '[Placeholder] Hotspot test two near Placeholder Corner',
   '[Placeholder] Test story for the hotspot glow. Delete me.',
   42.27945, -83.74380, 'Placeholder Corner', 'Street / road', 'Night', array['watched'], 'live'),
  (null, 'ann-arbor', 'encounter', '[Placeholder] Hotspot test three near Placeholder Corner',
   '[Placeholder] Test story for the hotspot glow. Delete me.',
   42.27945, -83.74280, 'Placeholder Corner', 'Street / road', 'Night', array['footsteps'], 'live');

-- TO REMOVE THEM LATER, run this:
-- delete from public.stories where title like '[Placeholder] Hotspot test%';
