-- Migration 005: Privacy-safe member lookup RPC (for auto-routing unknown logins to New Member screen)
-- + allow shared family/test phone numbers without appending random suffixes

-- 1. Privacy-safe check: returns ONLY boolean (true/false), exposes zero personal data
create or replace function public.check_member_exists(p_email text, p_phone text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.members
    where lower(email) = lower(trim(coalesce(p_email, '')))
  );
$$;

grant execute on function public.check_member_exists(text, text) to anon, authenticated;

-- 2. Allow email to remain the unique login key while permitting shared family/test phones
alter table public.members drop constraint if exists members_phone_key;

-- 3. Clean up any previously suffixed phone numbers (e.g. 0522459690-8-8a51 -> 0522459690)
update public.members
set phone = regexp_replace(phone, '-[0-9a-f]{1,8}(-[0-9a-f]{1,8})?$', '', 'i')
where phone ~ '-[0-9a-f]{1,8}(-[0-9a-f]{1,8})?$'
  and phone not like 'pending-%';
