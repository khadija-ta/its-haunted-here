-- Six [Placeholder] stories, added as approved ("live") so they show on the map.
-- Run AFTER setup.sql: Supabase dashboard > SQL Editor > New query > paste > Run.
-- Safe to run again: it replaces the placeholders instead of doubling them.

-- Seed stories have no user account behind them. (People posting on the site
-- still always get their own account as author.)
alter table public.stories alter column author_id drop not null;

delete from public.stories where author_id is null and title like '[Placeholder]%';

insert into public.stories
  (author_id, city, type, title, body, lat, lon, place_name, place_type, time_of_day, tags, status, created_at)
values
  (null, 'ann-arbor', 'folklore',
   '[Placeholder] The old well at Placeholder Park',
   '[Placeholder] This is where Khadija’s own local folklore story will go. People say the ground near the old tree is always colder than the rest of the park, even in summer. Replace this text with a story you wrote yourself.',
   42.2796, -83.7462, 'Placeholder Park', 'Old tree', 'Dusk',
   array['cold', 'watched'], 'live', '2026-10-01T12:00:00.000Z'),
  (null, 'ann-arbor', 'encounter',
   '[Placeholder] Footsteps above Placeholder Library',
   '[Placeholder] This is where a personal encounter will go, told in the first person. The lights flickered, the stairs creaked, and nobody was there. Replace this text with a story you wrote yourself.',
   42.2822, -83.7418, 'Placeholder Library', 'Campus', 'After dark',
   array['footsteps', 'lights', 'figure'], 'live', '2026-10-08T12:00:00.000Z'),
  (null, 'ann-arbor', 'legend',
   '[Placeholder] The lantern keeper of Placeholder Alley',
   '[Placeholder] This is where an invented legend will go. Legends grow with votes and retellings, so this pin is bigger than the others. Replace this text with a legend you made up yourself.',
   42.2785, -83.7405, 'Placeholder Alley', 'Street / road', 'Midnight',
   array['figure', 'smell'], 'live', '2026-10-15T12:00:00.000Z'),
  (null, 'lahore', 'folklore',
   '[Placeholder] The gate at Placeholder Darwaza',
   '[Placeholder] This is where Khadija’s own local folklore story from Lahore will go. Replace this text with a story you wrote yourself.',
   31.5722, 74.3288, 'Placeholder Darwaza', 'Historic site', 'Dawn',
   array['whispers', 'doors'], 'live', '2026-10-02T12:00:00.000Z'),
  (null, 'lahore', 'encounter',
   '[Placeholder] A heavy night at Placeholder Haveli',
   '[Placeholder] This is where a personal encounter from Lahore will go. Replace this text with a story you wrote yourself.',
   31.5712, 74.3342, 'Placeholder Haveli', 'Haveli / old house', 'Middle of the night',
   array['pressed', 'whispers', 'cold'], 'live', '2026-10-09T12:00:00.000Z'),
  (null, 'lahore', 'legend',
   '[Placeholder] The tea seller of Placeholder Bazaar',
   '[Placeholder] This is where an invented legend from Lahore will go. Replace this text with a legend you made up yourself.',
   31.5688, 74.3305, 'Placeholder Bazaar', 'Restaurant / shop', 'Evening',
   array['figure', 'animals'], 'live', '2026-10-16T12:00:00.000Z');

-- LATER, to remove all placeholders once your own stories are in:
-- delete from public.stories where title like '[Placeholder]%';
