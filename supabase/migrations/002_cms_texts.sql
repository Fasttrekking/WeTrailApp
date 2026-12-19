-- Migration 002: Editable App Texts (CMS) in settings table + public read for login screen text
alter table public.settings
  add column if not exists club_about text,
  add column if not exists texts jsonb not null default '{}'::jsonb;

drop policy if exists "settings_auth_read" on public.settings;
create policy "settings_public_read" on public.settings
  for select using (true);
