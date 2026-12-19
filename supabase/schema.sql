-- Run this once in your Supabase SQL Editor for https://wipnjrbahgpwvacebguq.supabase.co (safe to re-run)
create table if not exists public.site_content (
  id text primary key,
  socials jsonb not null default '[]'::jsonb,
  releases jsonb not null default '[]'::jsonb,
  sections jsonb not null default '{"catalog":true,"visuals":true,"profile":true,"dates":true,"booking":true}'::jsonb,
  profile jsonb not null default '{"eyebrow":"// ARTIST PROFILE","title":"Shawntel Black","lead":"Actress, singer, dancer, and 2026 National American Miss Oklahoma Jr. Teen.","body":"Placeholder artist bio — update anytime from the owner console. Shawntel brings stage presence, original music, and creative storytelling together across theatre, film, and live performance.","imprint":"IT\u0027S ME, SHAWNTEL!","latestSingle":"SPECTACULAR (2026)","base":"OKLAHOMA","portraitSrc":"/assets/shawntel-portrait.jpg"}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_content
  add column if not exists sections jsonb not null default '{"catalog":true,"visuals":true,"profile":true,"dates":true,"booking":true}'::jsonb;

alter table public.site_content
  add column if not exists profile jsonb not null default '{"eyebrow":"// ARTIST PROFILE","title":"Shawntel Black","lead":"Actress, singer, dancer, and 2026 National American Miss Oklahoma Jr. Teen.","body":"Placeholder artist bio — update anytime from the owner console. Shawntel brings stage presence, original music, and creative storytelling together across theatre, film, and live performance.","imprint":"IT\u0027S ME, SHAWNTEL!","latestSingle":"SPECTACULAR (2026)","base":"OKLAHOMA","portraitSrc":"/assets/shawntel-portrait.jpg"}'::jsonb;

alter table public.site_content
  add column if not exists slideshow jsonb not null default '{"fadeDurationMs":2000,"intervalMs":5000,"slides":[{"desktopSrc":"/assets/placeholder1-widescreen.jpg","mobileSrc":"/assets/placeholder1-vertical.jpg"},{"desktopSrc":"/assets/placeholder2-widescreen.jpg","mobileSrc":"/assets/placeholder2-vertical.jpg"},{"desktopSrc":"/assets/placeholder3-widescreen.jpg","mobileSrc":"/assets/placeholder3-vertical.jpg"},{"desktopSrc":"/assets/placeholder4-widescreen.jpg","mobileSrc":"/assets/placeholder4-vertical.jpg"},{"desktopSrc":"/assets/placeholder5-widescreen.jpg","mobileSrc":"/assets/placeholder5-vertical.jpg"},{"desktopSrc":"/assets/placeholder6-widescreen.jpg","mobileSrc":"/assets/placeholder6-vertical.jpg"},{"desktopSrc":"/assets/placeholder7-widescreen.jpg","mobileSrc":"/assets/placeholder7-vertical.jpg"},{"desktopSrc":"/assets/placeholder8-widescreen.jpg","mobileSrc":"/assets/placeholder8-vertical.jpg"},{"desktopSrc":"/assets/placeholder9-widescreen.jpg","mobileSrc":"/assets/placeholder9-vertical.jpg"},{"desktopSrc":"/assets/placeholder10-widescreen.jpg","mobileSrc":"/assets/placeholder10-vertical.jpg"}]}'::jsonb;

alter table public.site_content enable row level security;

-- Public visitors can read the catalog, sections, profile, and social links
drop policy if exists "Public read site_content" on public.site_content;
create policy "Public read site_content"
  on public.site_content
  for select
  using (true);

-- Only authenticated owner can insert/update (sign-ups disabled in Supabase Auth)
drop policy if exists "Owner write site_content" on public.site_content;
create policy "Owner write site_content"
  on public.site_content
  for all
  to authenticated
  using (true)
  with check (true);

-- Seed initial row
insert into public.site_content (id, socials, releases, sections)
values (
  'main',
  '[
    {"label":"Instagram","handle":"ITSMESHAWNTEL","url":"https://www.instagram.com/itsmeshawntel"},
    {"label":"YouTube","handle":"ITSMESHAWNTEL","url":"https://www.youtube.com/@itsmeshawntel"},
    {"label":"NAM OK Jr. Teen","handle":"THENAMOKJRTEEN","url":"https://www.instagram.com/thenamokjrteen"},
    {"label":"Spotify","handle":"SHAWNTEL BLACK","url":"#"}
  ]'::jsonb,
  '[
    {
      "id":"spectacular",
      "channel":"CH 01",
      "title":"Spectacular (Placeholder)",
      "type":"Single",
      "year":"2026",
      "duration":"03:12",
      "clipStart":0,
      "clipDuration":30,
      "audioSrc":"",
      "coverSrc":"/assets/placeholder1-widescreen.jpg",
      "mobileCoverSrc":"/assets/placeholder1-vertical.jpg",
      "accent":"#279CF5",
      "credits":"Performed by Shawntel Black · Placeholder Track",
      "description":"Placeholder release — upload the mastered audio and custom cover art from /admin.",
      "links":{"spotify":"#","apple":"#","youtube":"#"}
    },
    {
      "id":"might-as-well",
      "channel":"CH 02",
      "title":"Might as Well (Placeholder)",
      "type":"Single",
      "year":"2026",
      "duration":"02:58",
      "clipStart":0,
      "clipDuration":30,
      "audioSrc":"",
      "coverSrc":"/assets/placeholder2-widescreen.jpg",
      "mobileCoverSrc":"/assets/placeholder2-vertical.jpg",
      "accent":"#DFBA73",
      "credits":"Performed by Shawntel Black · Placeholder Track",
      "description":"Placeholder release — upload the mastered audio and custom cover art from /admin.",
      "links":{"spotify":"#","apple":"#","youtube":"#"}
    }
  ]'::jsonb,
  '{"catalog":true,"visuals":true,"profile":true,"dates":true,"booking":true}'::jsonb
)
on conflict (id) do nothing;

-- Public Storage bucket for album cover & portrait uploads
insert into storage.buckets (id, name, public)
values ('covers', 'covers', true)
on conflict (id) do nothing;

drop policy if exists "Public read covers" on storage.objects;
create policy "Public read covers"
  on storage.objects
  for select
  using (bucket_id = 'covers');

drop policy if exists "Owner upload covers" on storage.objects;
create policy "Owner upload covers"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'covers');

drop policy if exists "Owner update covers" on storage.objects;
create policy "Owner update covers"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'covers')
  with check (bucket_id = 'covers');

drop policy if exists "Owner delete covers" on storage.objects;
create policy "Owner delete covers"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'covers');

-- Public Storage bucket for song/audio uploads
insert into storage.buckets (id, name, public)
values ('audio', 'audio', true)
on conflict (id) do nothing;

drop policy if exists "Public read audio" on storage.objects;
create policy "Public read audio"
  on storage.objects
  for select
  using (bucket_id = 'audio');

drop policy if exists "Owner upload audio" on storage.objects;
create policy "Owner upload audio"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'audio');

drop policy if exists "Owner update audio" on storage.objects;
create policy "Owner update audio"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'audio')
  with check (bucket_id = 'audio');

drop policy if exists "Owner delete audio" on storage.objects;
create policy "Owner delete audio"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'audio');
