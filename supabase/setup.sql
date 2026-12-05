-- It's Haunted Here: database setup.
-- Run once: Supabase dashboard > SQL Editor > New query > paste this whole file > Run.

-- Public display name for each account (emails stay private).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 30),
  created_at timestamptz not null default now()
);

-- Moderators are assigned by hand (see the bottom of this file). One per city.
create table public.moderators (
  user_id uuid primary key references auth.users (id) on delete cascade,
  city text not null unique check (city in ('ann-arbor', 'lahore'))
);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  city text not null check (city in ('ann-arbor', 'lahore')),
  type text not null check (type in ('folklore', 'encounter', 'legend')),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  body text not null check (char_length(btrim(body)) between 1 and 3000),
  lat double precision not null,
  lon double precision not null,
  place_name text,
  place_type text,
  time_of_day text,
  tags text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'live', 'rejected')),
  created_at timestamptz not null default now(),
  -- Pins must be inside their city (same boxes as src/fakeData.js)
  constraint pin_inside_city check (
    (city = 'ann-arbor' and lat between 42.22 and 42.325 and lon between -83.8 and -83.67) or
    (city = 'lahore' and lat between 31.38 and 31.64 and lon between 74.2 and 74.48)
  )
);

-- "Is the signed-in person the moderator of this city?"
create function public.is_moderator(c text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.moderators m where m.user_id = auth.uid() and m.city = c)
$$;

-- Make a profile automatically when someone signs up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(btrim(new.raw_user_meta_data ->> 'display_name'), 30), ''), 'Anonymous'));
  return new;
end
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Permissions: start from nothing, then allow only what the site needs.
revoke all on public.profiles, public.moderators, public.stories from anon, authenticated;
grant select on public.profiles, public.stories to anon, authenticated;
grant select on public.moderators to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant insert (city, type, title, body, lat, lon, place_name, place_type, time_of_day, tags) on public.stories to authenticated;
grant update (status) on public.stories to authenticated;

-- Row rules: which rows each person may see or change.
alter table public.profiles enable row level security;
alter table public.moderators enable row level security;
alter table public.stories enable row level security;

create policy "Anyone can read display names" on public.profiles
  for select using (true);
create policy "Change your own name" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "See your own moderator role" on public.moderators
  for select to authenticated using (user_id = auth.uid());

create policy "See live stories, your own, or your city's if moderator" on public.stories
  for select using (status = 'live' or author_id = auth.uid() or public.is_moderator(city));
create policy "Post your own story as pending" on public.stories
  for insert to authenticated with check (author_id = auth.uid() and status = 'pending');
create policy "Moderators approve or reject in their city" on public.stories
  for update to authenticated using (public.is_moderator(city)) with check (public.is_moderator(city));

-- LATER (step 4): to make someone a moderator, run this with their email:
-- insert into public.moderators (user_id, city)
--   select id, 'ann-arbor' from auth.users where email = 'their-email@example.com';
