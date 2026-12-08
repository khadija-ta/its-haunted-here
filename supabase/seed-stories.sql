-- All the seed stories: the first 20 (9 Ann Arbor, 11 Lahore) plus 8 more Ann Arbor stories.
-- Run in the Supabase dashboard > SQL Editor > New query > paste > Run (after setup.sql and step4/5/6).
-- Safe to run again: it only adds a story if there is no seed story with that title yet.
-- It never doubles or overwrites stories, and never touches stories people posted on the site.
-- (So to change a story that is already in the database, delete it first, then run this again.)

-- Seed stories have no user account behind them. (People posting on the site
-- still always get their own account as author.)
alter table public.stories alter column author_id drop not null;

-- Extra, optional fields. Only seed stories use them; people posting on the site leave them empty
-- (they are not in the insert permission, so a visitor cannot fill them in).
--   place_in_title: the part of the title shown big and red (Creepster)
--   source_label / source_url: the "Source" line at the bottom of the story
--   author_name: who the story is credited to, instead of "It's Haunted Here"
alter table public.stories add column if not exists place_in_title text;
alter table public.stories add column if not exists source_label text;
alter table public.stories add column if not exists source_url text;
alter table public.stories add column if not exists author_name text;
alter table public.stories drop constraint if exists source_url_is_web_link;
alter table public.stories add constraint source_url_is_web_link check (source_url is null or source_url ~ '^https?://');

-- Leftovers from early testing
delete from public.stories where author_id is null and title like '[Placeholder]%';

insert into public.stories
  (author_id, city, type, title, place_in_title, body, lat, lon, place_name, place_type, time_of_day, tags, status, source_label, source_url, created_at, author_name)
select null, v.city, v.type, v.title, v.place_in_title, v.body, v.lat, v.lon, v.place_name, v.place_type, v.time_of_day, v.tags, v.status, v.source_label, v.source_url, v.created_at::timestamptz, v.author_name
from (values
  -- aa-01
  (null, 'ann-arbor', 'folklore',
   'The basement at the Gandy Dancer', 'Gandy Dancer',
   'Before it was a restaurant, this stone building was the city''s train depot, built in 1886. Trains brought everyone in: students, soldiers, families. The story people tell is that during the wars, especially World War I, bodies nobody came to claim were kept in the basement until they could be moved. The bodies left long ago. Some say not everyone who came through went with them. Staff and diners talk about feeling watched near the lower level, and about cold air in rooms that should be warm.',
   42.28722, -83.74222, 'Gandy Dancer (old Michigan Central depot), 401 Depot St', 'Restaurant / shop', 'Night',
   array['watched', 'cold', 'figure']::text[], 'live',
   '99.1 WFMK: Haunted in Ann Arbor: The Gandy Dancer', 'https://99wfmk.com/gandy-dancer-haunted-ann-arbor/', '2026-11-01T12:00:00.000Z', null),
  -- aa-02
  (null, 'ann-arbor', 'folklore',
   'The mailman who never clocked out at Arbor Brewing', 'Arbor Brewing',
   'Workers at this downtown brewpub say the building has company after closing. Some describe a mist drifting through the game area. Others have seen a man in an old mail carrier''s uniform, and a woman in Victorian clothes near the kitchen. Pots and pans have been known to fly. After the doors are locked, staff sometimes hear music and voices. One theory links the man to a 1935 shooting on the property. Long before that, in 1908, the building was the Star Theater, and students tore it apart in a riot over a rumor that the manager tried to pay a Michigan football player to throw a game.',
   42.28098, -83.74773, 'Arbor Brewing Company, E Washington St', 'Restaurant / shop', 'Middle of the night',
   array['figure', 'moving', 'laughter']::text[], 'live',
   'The Michigan Daily, Feb 7, 2019', 'https://digital.bentley.umich.edu/midaily/midaily.2019.02.07.001/12', '2026-11-02T12:00:00.000Z', null),
  -- aa-03
  (null, 'ann-arbor', 'folklore',
   'After hours at the Michigan Theater', 'Michigan Theater',
   'The old movie palace on Liberty Street is loud with organ music and crowds during the day. Once everyone goes home, people who work late say it never gets fully quiet. They talk about noises with no source: creaks from the balcony, footsteps in empty aisles, something like low talking behind the screen. Nobody agrees on who it might be. In a theater nearly a hundred years old, there are plenty of candidates.',
   42.27936, -83.74201, 'Michigan Theater, 603 E Liberty St', 'Historic site', 'Middle of the night',
   array['footsteps', 'whispers']::text[], 'live',
   'The Michigan Daily, Feb 7, 2019', 'https://digital.bentley.umich.edu/midaily/midaily.2019.02.07.001/12', '2026-11-03T12:00:00.000Z', null),
  -- aa-04
  (null, 'ann-arbor', 'folklore',
   'The woman in the Hatcher stacks', 'Hatcher stacks',
   'Students who study late in the Hatcher stacks pass around the same story: a woman walks the narrow aisles between the shelves, and if you look up from your book she''s already turning the corner. A campus ghost tour guide who dug into the building''s past couldn''t find anything bad that happened there. That doesn''t stop people from choosing a desk with their back to the wall.',
   42.2763, -83.73836, 'Hatcher Graduate Library, Central Campus', 'Campus', 'Middle of the night',
   array['figure', 'watched']::text[], 'live',
   'The Michigan Daily, Feb 7, 2019', 'https://digital.bentley.umich.edu/midaily/midaily.2019.02.07.001/12', '2026-11-04T12:00:00.000Z', null),
  -- aa-05
  (null, 'ann-arbor', 'folklore',
   'The girl in the cubicle at the Bentley', 'Bentley',
   'The Bentley holds the university''s archives: letters, photos and records from the past two centuries. Students say one lower-floor study cubicle isn''t always empty, and that a little girl sometimes sits there. No one knows who she is or why she''d be in an archive. It''s a story passed from student to student that no one has been able to confirm, which is how most good campus legends work.',
   42.29107, -83.71478, 'Bentley Historical Library, North Campus', 'Campus', 'Evening',
   array['figure', 'laughter']::text[], 'live',
   'The Michigan Daily, Feb 7, 2019', 'https://digital.bentley.umich.edu/midaily/midaily.2019.02.07.001/12', '2026-11-05T12:00:00.000Z', null),
  -- aa-06
  (null, 'ann-arbor', 'folklore',
   'The crying child on Broadway', 'Broadway',
   'In the 1800s a man calling himself Dr. Kellogg ran a "Medical Works" in a building on Broadway. He had never studied medicine. He claimed spirit guides helped him diagnose patients who wrote to him by mail. Visitors in the 1860s reported a child crying hard on the lower floors, day and night, and no child was ever found. People wondered whether it was one of the cases his spirits got wrong.',
   42.2888, -83.7448, 'Lower Town, Broadway St (old "Medical Works" site)', 'Street / road', null,
   array['laughter', 'whispers', 'voice']::text[], 'live',
   'The Michigan Daily, Sept 6, 1973', 'https://digital.bentley.umich.edu/midaily/mdp.39015071754456/75', '2026-11-06T12:00:00.000Z', null),
  -- aa-07
  (null, 'ann-arbor', 'folklore',
   'The ghost in the church attic', 'church attic',
   'In the late 1950s the congregation was convinced the building was haunted. Caretakers heard footsteps overhead at night and found no one. Books and newspapers moved or went missing, and food disappeared from the kitchen. In 1959 the mystery was solved: a young man had been living secretly in the attic for about four years, coming down only at night. Ann Arbor''s most famous "ghost" turned out to be a person.',
   42.2805, -83.7405, 'First United Methodist Church, State St & Huron', 'Historic site', 'Middle of the night',
   array['footsteps', 'moving', 'food']::text[], 'live',
   'Ann Arbor District Library: Ghost in the Attic', 'https://aadl.org/node/335312', '2026-11-07T12:00:00.000Z', null),
  -- aa-08
  (null, 'ann-arbor', 'folklore',
   'The lighting girl at Huron High', 'Huron High',
   'Theater kids at Huron High pass down a legend from the late 1970s: a student running the lights for a school play slipped from the catwalk above the stage and died. Ever since, people say she still looks after the show. Lights flicker or change cues by themselves, footsteps cross the catwalk when it''s empty, and some swear they''ve seen someone up there during rehearsals.',
   42.28167, -83.70333, 'Huron High School theater, Fuller Rd', 'Campus', 'Evening',
   array['lights', 'footsteps', 'figure']::text[], 'live',
   'WMMQ: Two Tales of Ann Arbor Apparitions', 'https://wmmq.com/haunted-michigan-two-tales-of-ann-arbor-apparitions/', '2026-11-08T12:00:00.000Z', null),
  -- aa-09
  (null, 'ann-arbor', 'folklore',
   'The anatomy lab under Randall', 'Randall',
   'Long before physics moved in, this was the site of the university''s first Medical Building, with an anatomy lab on the second floor. Medical schools in the 1800s needed bodies to study, and some of them weren''t donated. Stories of stolen corpses and late-night grave robbing follow the old medical school around. Students crossing this corner after dark joke that some of those bodies never got a proper goodbye.',
   42.2766, -83.7356, 'Randall Laboratory (site of the original Medical Building)', 'Campus', 'Night',
   array['cold', 'watched', 'smell']::text[], 'live',
   'Michigan Today: M go boo', 'https://michigantoday.umich.edu/galleries/galleries-m-go-boo', '2026-11-09T12:00:00.000Z', null),
  -- lhr-01
  (null, 'lahore', 'folklore',
   'The woman in the wall of Shahi Qila', 'Shahi Qila',
   'The fort was the seat of Mughal power, and stories of power usually come with stories of punishment. One version told by guides and visitors is about a woman of the court who was buried alive inside the fort''s walls. As the last of the earth covered her, people say the walls shook with her scream. Visitors since then describe a presence in the quieter corners and a woman''s figure seen at dusk, and some hear whispering where no one is standing.',
   31.588, 74.315, 'Lahore Fort (Shahi Qila)', 'Historic site', 'Night',
   array['whispers', 'figure', 'cold']::text[], 'live',
   'Medium: The Ghost of Lahore Fort', 'https://medium.com/@ksafeer795/the-ghost-of-lahore-fort-ae1515587a8a', '2026-11-10T12:00:00.000Z', null),
  -- lhr-02
  (null, 'lahore', 'folklore',
   'The emperor who never left Shahi Qila', 'Shahi Qila',
   'A popular legend says the spirit of Emperor Jahangir still walks the halls of the fort, a ruler who lost his freedom to his own son. People report a tall figure in royal clothes moving through the chambers, and footsteps pacing above them in empty galleries. Historians will tell you the story mixes things up. It was Shah Jahan who was imprisoned by his son, and that was in Agra. But in Lahore, this is the version people tell.',
   31.5886, 74.3135, 'Lahore Fort, royal quarters', 'Historic site', 'Middle of the night',
   array['figure', 'footsteps']::text[], 'live',
   'The Quill Magazine: Haunted places in Lahore', 'https://www.thequillmagazine.com/haunted-places-in-lahore/', '2026-11-11T12:00:00.000Z', null),
  -- lhr-03
  (null, 'lahore', 'folklore',
   'Anarkali''s tomb', 'Anarkali',
   'Every Lahori knows the legend. Anarkali, a court dancer, caught the eye of Prince Salim. Emperor Akbar saw her return the prince''s smile in a mirror and, in his rage, had her bricked up alive inside a wall. When Salim became Emperor Jahangir, the story goes, he built her this tomb. Historians doubt any of it happened, and the tomb may belong to someone else entirely. The building now holds the city''s archives, but people still lower their voices when they walk past it.',
   31.5675, 74.30056, 'Tomb of Anarkali (Punjab Archives), Civil Secretariat', 'Historic site', 'Evening',
   array['whispers', 'watched']::text[], 'live',
   'Dawn: Anarkali: myth, mystery and history', 'https://www.dawn.com/news/694833', '2026-11-12T12:00:00.000Z', null),
  -- lhr-04
  (null, 'lahore', 'folklore',
   'The princess behind Bhati Gate', 'Bhati Gate',
   'Bhati Gate is one of the old entrances to the Walled City. Locals tell of a Mughal princess locked away by her own father, who never got out. On quiet nights, when the bazaar has emptied and the lanes go dark, people say you might catch a glimpse of her near the gate, or hear her voice drifting down the alley.',
   31.5818, 74.3058, 'Bhati Gate, Walled City', 'Historic site', 'Night',
   array['whispers', 'figure']::text[], 'live',
   'Liputan6: 5 haunted places in Lahore', 'https://en.liputan6.com/trivia/read/6319741/5-haunted-places-in-lahore-pakistan-that-you-cant-ignore-to-explore', '2026-11-13T12:00:00.000Z', null),
  -- lhr-05
  (null, 'lahore', 'folklore',
   'The prince of Nau Nihal Singh''s Haveli', 'Nau Nihal Singh''s Haveli',
   'This is one of the few royal homes left from the Sikh period, and today it is a girls'' school. Its prince, Kanwar Nau Nihal Singh, died in 1840 under suspicious circumstances when a gateway collapsed on him on the very day of his father''s funeral. Many believed it was no accident. People say one ornate room upstairs never lost its royal feeling because he never left it. Students and staff have their own stories about footsteps and a watcher in the upper rooms.',
   31.5808, 74.311, 'Haveli Nau Nihal Singh (Victoria Girls High School), Walled City', 'Haveli / old house', 'Night',
   array['figure', 'footsteps', 'watched']::text[], 'live',
   'Haunted Places in Lahore blog: Nau Nihal Singh Haveli', 'https://haunted-places-in-lahore.blogspot.com/2024/06/haunted-places-in-lahore-victoria-girls.html', '2026-11-14T12:00:00.000Z', null),
  -- lhr-06
  (null, 'lahore', 'folklore',
   'Shakuntala''s room at LCWU', 'LCWU',
   'Every LCWU student hears this one in their first week. During the British Raj, the story goes, a young Hindu woman named Shakuntala died under a tree that stood where the university is now. When the campus was built, a room went up exactly where the tree had been. That room is said to stay sealed. Students trade stories about whispers behind its door, a sudden chill in the corridor outside, and a door that won''t stay shut.',
   31.5388, 74.3327, 'Lahore College for Women University, Jail Road', 'Campus', 'Night',
   array['whispers', 'cold', 'doors']::text[], 'live',
   'Brandsynario: Haunted places in Lahore', 'https://www.brandsynario.com/?p=208371', '2026-11-15T12:00:00.000Z', null),
  -- lhr-07
  (null, 'lahore', 'folklore',
   'Voices in the basement at FJMU', 'FJMU',
   'Students at the medical college tell of a basement that was used to hold women prisoners before Partition, a place where women and children are said to have suffered and died. Now, legend says, their voices carry up from below late at night. Some say they''ve seen figures down there, and that things left in the basement are found moved around again and again.',
   31.5545, 74.3255, 'Fatima Jinnah Medical University, Queens Road', 'Campus', 'Middle of the night',
   array['whispers', 'moving', 'figure']::text[], 'live',
   'Brandsynario: Haunted places in Lahore', 'https://www.brandsynario.com/?p=208371', '2026-11-16T12:00:00.000Z', null),
  -- lhr-08
  (null, 'lahore', 'folklore',
   'The soldier in the Lahore Museum', 'Lahore Museum',
   'The museum across from Zamzama, Kipling''s famous cannon, holds centuries of objects, and some say one visitor never checked out. The legend is about a British soldier killed during the 1857 uprising whose figure has been seen walking through the halls and galleries. Guards on late shifts talk about boots echoing on the stone floors after the last visitor has gone.',
   31.5687, 74.3082, 'Lahore Museum, The Mall', 'Historic site', 'Evening',
   array['figure', 'footsteps']::text[], 'live',
   'The Quill Magazine: Haunted places in Lahore', 'https://www.thequillmagazine.com/haunted-places-in-lahore/', '2026-11-17T12:00:00.000Z', null),
  -- lhr-09
  (null, 'lahore', 'folklore',
   'The soldier among the graves at Gora Qabristan', 'Gora Qabristan',
   'Lahore''s old Christian cemeteries are full of British graves from the Raj, many of them soldiers and officers who died far from home of war or malaria. One story says a soldier killed in World War I still walks among the headstones at night in uniform, as if waiting to be called home.',
   31.53398, 74.34897, 'Gora Qabristan (old Christian cemetery), Jail Road', 'Graveyard', 'Night',
   array['figure', 'watched', 'cold']::text[], 'live',
   'The Quill Magazine: Haunted places in Lahore', 'https://www.thequillmagazine.com/haunted-places-in-lahore/', '2026-11-18T12:00:00.000Z', null),
  -- lhr-10
  (null, 'lahore', 'folklore',
   'The dogs of Miani Sahib', 'Miani Sahib',
   'Miani Sahib is one of the oldest and largest graveyards in the region, a city of the dead in the middle of Lahore. Gravediggers and night visitors tell of dogs that roam between the graves after dark, with eyes that glow like embers. They don''t bark and they don''t come close. They just watch you walk by.',
   31.5498, 74.317, 'Miani Sahib Graveyard, Bahawalpur Road', 'Graveyard', 'Night',
   array['animals', 'watched']::text[], 'live',
   'The Legend Lores: Ghostly Dogs of Lahore', 'https://thelegendlores.blogspot.com/2024/08/ghostly-dogs-of-lahore-tales-from.html', '2026-11-19T12:00:00.000Z', null),
  -- lhr-11
  (null, 'lahore', 'folklore',
   'Don''t sit under the peepal after dark', 'peepal',
   'Every Lahori grandmother has said it: don''t sit under a peepal or banyan tree after maghrib, and don''t sleep under one. Old trees are said to be home to jinn and churails, who don''t like being disturbed. People who ignored the warning tell of whispering in the leaves with no wind, of being pressed down in their sleep that night, and of the feeling of eyes in the branches. The city''s old gardens are full of these trees, so consider yourself warned.',
   31.553, 74.33, 'Bagh-e-Jinnah (Lawrence Garden)', 'Old tree', 'Night',
   array['whispers', 'pressed', 'watched']::text[], 'live',
   'Common Punjabi folk belief (no single source)', null, '2026-11-20T12:00:00.000Z', null),
  -- aa-10
  (null, 'ann-arbor', 'encounter',
   'The globe that fell at Crazy Wisdom Bookstore', 'Crazy Wisdom Bookstore',
   'One evening after closing, a glass globe from a ceiling light shattered right behind an employee. The fixture kept swinging back and forth, though no door was open and there was no breeze. (Reported by Crazy Wisdom Journal, 2025.)',
   42.280995, -83.748919, 'Crazy Wisdom Bookstore, 114 S Main St', 'Restaurant / shop', 'Evening',
   array['lights', 'moving']::text[], 'live',
   null, null, '2026-12-07T12:00:00.000Z', 'Crazy Wisdom Journal'),
  -- aa-11
  (null, 'ann-arbor', 'encounter',
   'A call from the empty tearoom at Crazy Wisdom Bookstore', 'Crazy Wisdom Bookstore',
   'Months after the upstairs tearoom closed for good, the front desk phone lit up with a call from the tearoom line. Nobody was up there. (Reported by Crazy Wisdom Journal, 2025.)',
   42.28088, -83.74903, 'Crazy Wisdom Bookstore, 114 S Main St', 'Restaurant / shop', 'Night',
   array['lights', 'watched']::text[], 'live',
   null, null, '2026-12-07T12:01:00.000Z', 'Crazy Wisdom Journal'),
  -- aa-12
  (null, 'ann-arbor', 'encounter',
   'Giggles by the elevator at Crazy Wisdom Bookstore', 'Crazy Wisdom Bookstore',
   'Staff closing up the store have heard giggling near the basement elevator, like little girls playing. When they checked, the basement was empty. (Reported by Crazy Wisdom Journal, 2025.)',
   42.28088, -83.748808, 'Crazy Wisdom Bookstore, 114 S Main St', 'Restaurant / shop', 'Night',
   array['laughter']::text[], 'live',
   null, null, '2026-12-07T12:02:00.000Z', 'Crazy Wisdom Journal'),
  -- aa-13
  (null, 'ann-arbor', 'encounter',
   'Flying candy at Rocket Fizz', 'Rocket Fizz',
   'In the 1896 Pratt Block, staff at the candy shop say products sometimes launch off the shelves on their own, occasionally right at them, even in the middle of the day. (Reported by Crazy Wisdom Journal, 2025.)',
   42.279183, -83.748818, 'Rocket Fizz, Pratt Block, S Main St', 'Restaurant / shop', 'Afternoon',
   array['moving']::text[], 'live',
   null, null, '2026-12-07T12:03:00.000Z', 'Crazy Wisdom Journal'),
  -- aa-14
  (null, 'ann-arbor', 'encounter',
   'Glasses off the shelf at the Gandy Dancer', 'Gandy Dancer',
   'In this 1886 train depot turned restaurant, glasses have slid off shelves with no one near them, and a well-dressed man has been seen in the halls before vanishing. (Reported by Crazy Wisdom Journal, 2025.)',
   42.287186, -83.741686, 'Gandy Dancer, 401 Depot St', 'Historic site', 'Night',
   array['moving', 'figure']::text[], 'live',
   null, null, '2026-12-07T12:04:00.000Z', 'Crazy Wisdom Journal'),
  -- aa-15
  (null, 'ann-arbor', 'encounter',
   'The old Michigan Inn', 'Michigan Inn',
   'Long before it was torn down, the old Michigan Inn had a reputation among west-side locals as one of Ann Arbor''s most haunted spots. One commenter says their parents had strange paranormal experiences while staying there. Another remembers a car sitting at the bottom of the empty swimming pool, placed in a way that seemed to need a crane. The building is gone now, but people say the empty lot still feels off. (Shared by u/KarasuKen and u/Appropriate_Clue_988 on r/AnnArbor, 2024.)',
   42.282854, -83.788352, 'Former Michigan Inn site, Jackson Rd (approximate)', 'Historic site', 'Night',
   array['watched', 'moving']::text[], 'live',
   null, null, '2026-12-07T12:05:00.000Z', 'r/AnnArbor'),
  -- aa-16
  (null, 'ann-arbor', 'legend',
   'The creeper of the Leslie Park woods', 'Leslie Park',
   'Kids who grew up in Arrowwood in the ''80s and ''90s had a rite of passage: friends would take you into the woods near Leslie Park after sundown. Back there sat a boarded-up gas station, a rusted bus, old cars and abandoned furniture. Legend says an old creeper still roams those trails. (Shared by u/TazzzTM, u/snake_plant8 and u/MigookinTeecha on r/AnnArbor, 2024.)',
   42.309425, -83.726067, 'Woods near Leslie Park', 'Old tree', 'Night',
   array['figure', 'watched']::text[], 'live',
   null, null, '2026-12-07T12:06:00.000Z', 'r/AnnArbor'),
  -- aa-17
  (null, 'ann-arbor', 'folklore',
   'Heyoon, the skull in the woods', 'Heyoon',
   'Hidden in the woods outside town is Heyoon, a giant skull-like stone sculpture. Locals passed around hushed stories about it for years: occult connections, and claims that its eyes line up with certain stars on certain nights. Those who''ve found it say it''s less creepy than the rumors, and almost cute. (Shared by u/gaiusjozka and u/ackudragon on r/AnnArbor, 2024.)',
   42.29, -83.79, 'Woods west of Ann Arbor (approximate)', 'Other', 'Night',
   array['watched']::text[], 'live',
   null, null, '2026-12-07T12:07:00.000Z', 'r/AnnArbor')
) as v (no_author, city, type, title, place_in_title, body, lat, lon, place_name, place_type, time_of_day, tags, status, source_label, source_url, created_at, author_name)
where not exists (select 1 from public.stories s where s.author_id is null and s.title = v.title);
