-- Migration 003: Editable App Texts + Health Declaration Questions + Automatic Admin Alert Trigger
-- Safe to run multiple times (idempotent)

-- 1. Ensure settings supports CMS texts & editable health declaration questions
alter table public.settings
  add column if not exists club_about text,
  add column if not exists texts jsonb not null default '{}'::jsonb;

drop policy if exists "settings_auth_read" on public.settings;
drop policy if exists "settings_public_read" on public.settings;
create policy "settings_public_read" on public.settings
  for select using (true);

-- 2. Automatically create an Admin alert/task whenever ANY member submits a health declaration
create or replace function public.notify_admin_on_health_declaration()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_member_name text;
begin
  select coalesce(name, email, 'מתאמן חדש') into v_member_name
  from public.members
  where id = new.member_id;

  insert into public.admin_tasks (type, title, member_id, status)
  values (
    case when new.has_flags then 'health_flag_review' else 'new_health_declaration' end,
    case
      when new.has_flags then '⚠️ דגל בהצהרת בריאות – ' || coalesce(v_member_name, 'מתאמן חדש')
      else 'הצהרת בריאות חדשה – ' || coalesce(v_member_name, 'מתאמן חדש')
    end,
    new.member_id,
    'open'
  );

  return new;
end;
$$;

drop trigger if exists trg_health_declaration_admin_alert on public.health_declarations;
create trigger trg_health_declaration_admin_alert
  after insert on public.health_declarations
  for each row
  execute function public.notify_admin_on_health_declaration();
