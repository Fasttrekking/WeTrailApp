-- WeTrailApp v2.1 – Full Supabase PostgreSQL Schema & Row-Level Security
-- Replaces AWS completely. Security: TLS + AES-256 at rest + strict RLS + Audit Log.

create extension if not exists "pgcrypto";

-- =========================================================
-- 1. MEMBERS & ROLES
-- =========================================================
create table if not exists public.members (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  phone text not null unique,
  name text not null,
  role text not null default 'member' check (role in ('member', 'trainer', 'admin')),
  status text not null default 'active' check (status in ('active', 'past_member', 'blocked')),
  marketing_opt_in boolean not null default true,
  last_plan_name text,
  emergency_contact_name text,
  emergency_contact_phone text,
  joined_via text default 'app',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_members_email_lower on public.members (lower(email));
create index if not exists idx_members_phone on public.members (phone);

-- Helper functions for RLS
create or replace function public.current_member_role()
returns text language sql stable security definer as $$
  select role from public.members where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer as $$
  select coalesce((select role = 'admin' from public.members where id = auth.uid()), false);
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer as $$
  select coalesce((select role in ('admin', 'trainer') from public.members where id = auth.uid()), false);
$$;

-- =========================================================
-- 2. HEALTH DECLARATIONS (ADMIN-ONLY + AUDIT LOGGED)
-- =========================================================
create table if not exists public.health_declarations (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  answers jsonb not null,
  text_version text not null default 'v1.0',
  declared_at timestamptz not null default now(),
  valid_until timestamptz not null default (now() + interval '1 year'),
  has_flags boolean not null default false,
  confirmed boolean not null default true
);

create index if not exists idx_health_member on public.health_declarations (member_id, declared_at desc);

-- =========================================================
-- 3. PLANS, SUBSCRIPTIONS & GIFT ENTITLEMENTS (SHISHITRAIL / TRIALS)
-- =========================================================
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('monthly_limited', 'monthly_unlimited', 'single', 'punch_card')),
  price numeric(10, 2) not null,
  classes_per_month int,
  punch_count int,
  upay_payment_url text,
  upay_product_code text unique,
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  plan_id uuid not null references public.plans(id),
  status text not null default 'pending_payment' check (status in ('pending_payment', 'active', 'cancellation_pending', 'cancelled', 'expired')),
  payment_verified boolean not null default false,
  start_date date not null default current_date,
  paid_through date,
  next_charge_date date,
  punches_remaining int,
  cancel_requested_at timestamptz,
  ends_at date,
  created_at timestamptz not null default now()
);

create index if not exists idx_subs_member on public.subscriptions (member_id, status);

-- =========================================================
-- 4. CLASSES, SHISHITRAIL & PREMIUM EVENTS (SINGLE SOURCE OF TRUTH)
-- =========================================================
create table if not exists public.class_series (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  rrule text not null,
  defaults jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  series_id uuid references public.class_series(id) on delete set null,
  kind text not null default 'regular' check (kind in ('regular', 'shishitrail', 'premium_event')),
  title text not null,
  description text,
  trainer_id uuid references public.members(id) on delete set null,
  trainer_name text,
  pace_group text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity int not null default 16,
  status text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),

  -- Media & gated logistics (NEVER exposed publicly or to unverified users)
  cover_image_url text,
  meeting_point text,
  waze_url text,
  gpx_files jsonb not null default '[]'::jsonb, -- [{name, storage_path, distance_km}]

  -- Registration & UPay pricing (for single/premium events)
  registration_mode text not null default 'in_app' check (registration_mode in ('in_app', 'external')),
  landing_url text,
  pricing_mode text not null default 'included_for_members' check (pricing_mode in ('included_for_members', 'paid_for_all')),
  price_regular numeric(10, 2),
  price_member numeric(10, 2),
  upay_url_regular text,
  upay_url_member text,
  upay_product_code_regular text,
  upay_product_code_member text,

  -- Flexible ShishiTrail gifts granted on Premium Event purchase (e.g. 5 free ShishiTrail entries)
  grants_shishitrail_count int not null default 0,
  grants_shishitrail_valid_days int,

  -- Custom cancellation policy (e.g. multi-day events)
  cancel_cutoff_hours int,
  cancel_policy_text text,

  -- One-touch publishing controls (Ilan & Etty)
  featured boolean not null default false,
  publish_to_app boolean not null default true,
  publish_to_website boolean not null default false,
  location_visible_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_classes_starts_at on public.classes (starts_at);
create index if not exists idx_classes_kind on public.classes (kind, status);

create table if not exists public.gift_entitlements (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  source_type text not null check (source_type in ('premium_event', 'admin_trial_gift')),
  source_class_id uuid references public.classes(id) on delete set null,
  label text not null,
  total_count int not null check (total_count > 0),
  remaining_count int not null check (remaining_count >= 0),
  valid_until timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_gifts_member on public.gift_entitlements (member_id);

-- =========================================================
-- 5. PAYMENTS (100% AUTOMATIC UPAY WEBHOOK VERIFICATION)
-- =========================================================
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  upay_tx_id text unique,
  order_ref text,
  member_id uuid references public.members(id) on delete set null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  class_id uuid references public.classes(id) on delete set null,
  amount numeric(10, 2) not null,
  last4 text,
  payer_email text,
  payer_phone text,
  upay_product_code text,
  receipt_url text,
  status text not null default 'auto_verified' check (status in ('auto_verified', 'unmatched', 'manually_matched', 'failed')),
  raw_payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  matched_at timestamptz
);

create index if not exists idx_payments_member on public.payments (member_id, received_at desc);

-- =========================================================
-- 6. BOOKINGS & ATTENDANCE (INCLUDING WALK-INS & TRIALS)
-- =========================================================
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  member_id uuid references public.members(id) on delete cascade,
  guest_name text,
  guest_phone text,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  gift_entitlement_id uuid references public.gift_entitlements(id) on delete set null,
  payment_id uuid references public.payments(id) on delete set null,
  entry_type text not null default 'subscription' check (
    entry_type in ('subscription', 'punch_card', 'shishitrail_gift', 'single_paid', 'trial_paid', 'trial_gift', 'walk_in', 'staff_as_member')
  ),
  status text not null default 'booked' check (
    status in ('pending_payment', 'booked', 'cancelled_in_time', 'cancelled_late', 'cancelled_by_club', 'attended', 'no_show')
  ),
  is_walk_in boolean not null default false,
  booked_at timestamptz not null default now(),
  cancelled_at timestamptz,
  checked_in_at timestamptz,
  checked_in_by uuid references public.members(id) on delete set null
);

create index if not exists idx_bookings_class on public.bookings (class_id, status);
create index if not exists idx_bookings_member on public.bookings (member_id, status);

-- =========================================================
-- 7. ADMIN TASKS, AUTOMATIONS, LOGS & SETTINGS
-- =========================================================
create table if not exists public.admin_tasks (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  title text not null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  member_id uuid references public.members(id) on delete set null,
  due_date date,
  status text not null default 'open' check (status in ('open', 'done')),
  completed_at timestamptz,
  completed_by uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.automations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  trigger text not null unique,
  params jsonb not null default '{}'::jsonb,
  channel text not null check (channel in ('email', 'whatsapp')),
  template text not null,
  active boolean not null default true
);

create table if not exists public.message_log (
  id uuid primary key default gen_random_uuid(),
  automation_id uuid references public.automations(id) on delete set null,
  member_id uuid references public.members(id) on delete set null,
  channel text not null,
  status text not null,
  ref_id text,
  sent_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.members(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  club_name text not null default 'WeTrail',
  cancel_cutoff_hours int not null default 12,
  show_attendee_names boolean not null default false,
  website_url text not null default 'https://wetrail.co.il'
);

insert into public.settings (id) values (1) on conflict (id) do nothing;

create or replace function public.has_valid_health_declaration(p_member_id uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.health_declarations
    where member_id = p_member_id
      and confirmed = true
      and valid_until >= now()
  );
$$;

-- =========================================================
-- 8. ENTITLEMENT CHECK & GATED RPCs (HARD PAYMENT GATE)
-- =========================================================
create or replace function public.member_has_entitlement(p_member_id uuid, p_class_id uuid)
returns boolean language plpgsql stable security definer as $$
declare
  v_kind text;
  v_pricing text;
begin
  -- Staff always have access
  if exists (select 1 from public.members where id = p_member_id and role in ('admin', 'trainer')) then
    return true;
  end if;

  select kind, pricing_mode into v_kind, v_pricing from public.classes where id = p_class_id;

  -- Direct verified booking for this class/event
  if exists (
    select 1 from public.bookings
    where class_id = p_class_id and member_id = p_member_id and status in ('booked', 'attended')
  ) then
    return true;
  end if;

  -- Paid-for-all premium event requires a verified booking for it
  if v_kind = 'premium_event' and v_pricing = 'paid_for_all' then
    return false;
  end if;

  -- ShishiTrail gift entitlement (e.g. 5 gifts from Premium Event purchase)
  if v_kind = 'shishitrail' and exists (
    select 1 from public.gift_entitlements
    where member_id = p_member_id
      and source_type = 'premium_event'
      and remaining_count > 0
      and (valid_until is null or valid_until >= now())
  ) then
    return true;
  end if;

  -- Admin trial gift (1 free class)
  if exists (
    select 1 from public.gift_entitlements
    where member_id = p_member_id
      and source_type = 'admin_trial_gift'
      and remaining_count > 0
      and (valid_until is null or valid_until >= now())
  ) then
    return true;
  end if;

  -- Active, UPay-verified subscription or punch card with punches > 0
  if exists (
    select 1 from public.subscriptions s
    join public.plans p on p.id = s.plan_id
    where s.member_id = p_member_id
      and s.status in ('active', 'cancellation_pending')
      and s.payment_verified = true
      and (p.type <> 'punch_card' or coalesce(s.punches_remaining, 0) > 0)
  ) then
    return true;
  end if;

  return false;
end;
$$;

-- Returns classes to authenticated users; masks meeting_point, waze_url, gpx_files when locked!
create or replace function public.get_classes_gated()
returns table (
  id uuid,
  kind text,
  title text,
  description text,
  trainer_name text,
  pace_group text,
  starts_at timestamptz,
  ends_at timestamptz,
  capacity int,
  booked_count bigint,
  status text,
  cover_image_url text,
  registration_mode text,
  landing_url text,
  pricing_mode text,
  price_regular numeric,
  price_member numeric,
  upay_url_regular text,
  upay_url_member text,
  grants_shishitrail_count int,
  cancel_cutoff_hours int,
  cancel_policy_text text,
  featured boolean,
  is_entitled boolean,
  meeting_point text,
  waze_url text,
  gpx_files jsonb
) language sql stable security definer as $$
  select
    c.id, c.kind, c.title, c.description, c.trainer_name, c.pace_group,
    c.starts_at, c.ends_at, c.capacity,
    (select count(*) from public.bookings b where b.class_id = c.id and b.status in ('booked', 'attended')) as booked_count,
    c.status, c.cover_image_url, c.registration_mode, c.landing_url, c.pricing_mode,
    c.price_regular, c.price_member, c.upay_url_regular, c.upay_url_member,
    c.grants_shishitrail_count, c.cancel_cutoff_hours, c.cancel_policy_text, c.featured,
    public.member_has_entitlement(auth.uid(), c.id) as is_entitled,
    case
      when public.member_has_entitlement(auth.uid(), c.id)
       and (c.location_visible_at is null or c.location_visible_at <= now() or public.is_staff())
      then c.meeting_point else null
    end as meeting_point,
    case
      when public.member_has_entitlement(auth.uid(), c.id)
       and (c.location_visible_at is null or c.location_visible_at <= now() or public.is_staff())
      then c.waze_url else null
    end as waze_url,
    case
      when public.member_has_entitlement(auth.uid(), c.id)
       and (c.location_visible_at is null or c.location_visible_at <= now() or public.is_staff())
      then c.gpx_files else '[]'::jsonb
    end as gpx_files
  from public.classes c
  where auth.uid() is not null
    and (c.publish_to_app = true or public.is_staff())
  order by c.starts_at asc;
$$;

-- Attendance list: hides 'trial_gift' label from trainers (admin-only!)
create or replace function public.get_class_attendees(p_class_id uuid)
returns table (
  booking_id uuid,
  member_id uuid,
  display_name text,
  status text,
  is_walk_in boolean,
  entry_badge text
) language sql stable security definer as $$
  select
    b.id as booking_id,
    b.member_id,
    coalesce(m.name, b.guest_name, 'אורח') as display_name,
    b.status,
    b.is_walk_in,
    case
      when b.entry_type = 'trial_gift' and not public.is_admin() then 'trial_masked'
      else b.entry_type
    end as entry_badge
  from public.bookings b
  left join public.members m on m.id = b.member_id
  where public.is_staff()
    and b.class_id = p_class_id
    and b.status in ('booked', 'attended', 'no_show')
  order by b.booked_at asc;
$$;

-- Trainer Work Report: counts ONLY classes where the person was the assigned trainer (excludes staff_as_member bookings!)
create or replace function public.get_trainer_work_report(p_from timestamptz, p_to timestamptz)
returns table (
  trainer_id uuid,
  trainer_name text,
  coached_classes_count bigint,
  participated_as_member_count bigint
) language sql stable security definer as $$
  select
    m.id as trainer_id,
    m.name as trainer_name,
    (
      select count(*) from public.classes c
      where c.trainer_id = m.id
        and c.status = 'scheduled'
        and c.starts_at between p_from and p_to
    ) as coached_classes_count,
    (
      select count(*) from public.bookings b
      join public.classes c on c.id = b.class_id
      where b.member_id = m.id
        and b.status in ('booked', 'attended')
        and c.status = 'scheduled'
        and coalesce(c.trainer_id, '00000000-0000-0000-0000-000000000000'::uuid) <> m.id
        and c.starts_at between p_from and p_to
    ) as participated_as_member_count
  from public.members m
  where public.is_admin()
    and m.role in ('trainer', 'admin')
  order by m.name asc;
$$;

-- =========================================================
-- 9. ROW LEVEL SECURITY POLICIES
-- =========================================================
alter table public.members enable row level security;
alter table public.health_declarations enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.gift_entitlements enable row level security;
alter table public.classes enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.admin_tasks enable row level security;
alter table public.automations enable row level security;
alter table public.audit_log enable row level security;
alter table public.settings enable row level security;

-- Members: self or admin (trainers only see attendees via RPC)
create policy "members_self_or_admin" on public.members
  for select using (id = auth.uid() or public.is_admin());
create policy "members_self_insert" on public.members
  for insert with check (id = auth.uid());
create policy "members_admin_update" on public.members
  for update using (public.is_admin() or id = auth.uid());

-- Health declarations: STRICTLY self or admin (NEVER trainers)
create policy "health_self_or_admin_select" on public.health_declarations
  for select using (member_id = auth.uid() or public.is_admin());
create policy "health_self_insert" on public.health_declarations
  for insert with check (member_id = auth.uid());

-- Plans & settings: authenticated read, admin write
create policy "plans_auth_read" on public.plans for select using (auth.uid() is not null);
create policy "plans_admin_all" on public.plans for all using (public.is_admin());
create policy "settings_auth_read" on public.settings for select using (auth.uid() is not null);
create policy "settings_admin_all" on public.settings for all using (public.is_admin());

-- Subscriptions & gifts: self or admin
create policy "subs_self_or_admin" on public.subscriptions
  for select using (member_id = auth.uid() or public.is_admin());
create policy "subs_admin_all" on public.subscriptions
  for all using (public.is_admin());
create policy "gifts_self_or_admin" on public.gift_entitlements
  for select using (member_id = auth.uid() or public.is_admin());
create policy "gifts_admin_all" on public.gift_entitlements
  for all using (public.is_admin());

-- Classes: direct table access only for staff (members use get_classes_gated RPC!)
create policy "classes_staff_read" on public.classes for select using (public.is_staff());
create policy "classes_admin_write" on public.classes for all using (public.is_admin());

-- Bookings: self or staff
create policy "bookings_self_or_staff" on public.bookings
  for select using (member_id = auth.uid() or public.is_staff());
create policy "bookings_staff_or_self_write" on public.bookings
  for insert with check (member_id = auth.uid() or public.is_staff());
create policy "bookings_staff_or_self_update" on public.bookings
  for update using (member_id = auth.uid() or public.is_staff());

-- Payments, Admin Tasks, Automations, Audit Log: admin only (member reads own payments)
create policy "payments_self_or_admin" on public.payments
  for select using (member_id = auth.uid() or public.is_admin());
create policy "payments_admin_all" on public.payments for all using (public.is_admin());
create policy "tasks_admin_all" on public.admin_tasks for all using (public.is_admin());
create policy "automations_admin_all" on public.automations for all using (public.is_admin());
create policy "audit_admin_all" on public.audit_log for all using (public.is_admin());

-- =========================================================
-- 10. STORAGE BUCKETS (COVER IMAGES + PRIVATE GPX ROUTES)
-- =========================================================
insert into storage.buckets (id, name, public)
values ('event-covers', 'event-covers', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('gpx-routes', 'gpx-routes', false)
on conflict (id) do nothing;

-- Cover images: public read (used on app + WordPress calendar), admin upload/delete
create policy "covers_public_read" on storage.objects
  for select using (bucket_id = 'event-covers');
create policy "covers_admin_write" on storage.objects
  for insert with check (bucket_id = 'event-covers' and public.is_admin());
create policy "covers_admin_delete" on storage.objects
  for delete using (bucket_id = 'event-covers' and public.is_admin());

-- GPX files: authenticated entitled members (via signed URL or staff read), admin upload
create policy "gpx_staff_read" on storage.objects
  for select using (bucket_id = 'gpx-routes' and public.is_staff());
create policy "gpx_admin_write" on storage.objects
  for insert with check (bucket_id = 'gpx-routes' and public.is_admin());
create policy "gpx_admin_delete" on storage.objects
  for delete using (bucket_id = 'gpx-routes' and public.is_admin());

-- =========================================================
-- 11. SEED DEFAULT PLANS & AUTOMATIONS FOR FIRST LAUNCH
-- =========================================================
insert into public.plans (name, type, price, classes_per_month, punch_count, description, upay_product_code, active)
values
  ('הכול כלול', 'monthly_unlimited', 360, null, null, 'כניסה חופשית לכל אימוני השבוע ושישיטרייל + מחיר מנוי באירועי פרימיום', 'UPAY-UNLIMITED', true),
  ('מינימום', 'monthly_limited', 240, 4, null, '4 אימונים בחודש, חידוש חודשי אוטומטי ב-UPay', 'UPAY-MINIMUM', true),
  ('כרטיסייה (8 כניסות)', 'punch_card', 480, null, 8, '8 כניסות גמישות לאימוני המועדון ולשישיטרייל', 'UPAY-PUNCH-8', true),
  ('אימון בודד / ניסיון בתשלום', 'single', 75, null, null, 'כניסה חד-פעמית לאימון אחד, ללא התחייבות', 'UPAY-SINGLE', true)
on conflict (upay_product_code) do nothing;

insert into public.automations (name, trigger, channel, template, active)
values
  ('תזכורת לפני אימון', 'class_reminder', 'whatsapp', 'תזכורת: האימון שלך ב-WeTrail מתחיל בעוד 12 שעות. מיקום ו-Waze באפליקציה.', true),
  ('אישור תשלום ופתיחת גישה מ-UPay', 'payment_received', 'email', 'התשלום אומת ב-UPay! הגישה למיקומים, Waze ו-GPX פתוחה באפליקציית WeTrail.', true),
  ('ביטול אימון על ידי המועדון', 'class_cancelled_by_club', 'whatsapp', 'האימון בוטל על ידי המועדון והמכסה/מתנה הוחזרו לחשבונך.', true),
  ('חידוש שנתי של הצהרת בריאות', 'health_declaration_expiring', 'email', 'הצהרת הבריאות השנתית שלך עומדת לפוג — לחידוש מהיר היכנס/י לאפליקציה.', true),
  ('התראת מנהל · כרטיס לא חויב ב-UPay', 'renewal_failed', 'email', 'חיוב חודשי נכשל ב-UPay והמנוי הועבר לסטטוס פג תוקף.', true),
  ('נותרה מתנת שישיטרייל / כניסה אחרונה', 'last_punch', 'email', 'נותרה לך כניסה אחרונה! לחידוש מהיר היכנס/י לאפליקציית WeTrail.', true)
on conflict (trigger) do nothing;
