-- 008_public_events_and_archive_rpc.sql
-- Safe public RPCs for WeTrailSite:
-- 1. get_public_website_events()  -> upcoming events (partial public preview, NO Waze / meeting_point / GPX content!)
-- 2. get_public_archive_events()  -> past events (auto-grows WeTrailSite /archive/ pages!)
-- 3. get_public_event_by_id(uuid) -> single event partial preview page (/event/:id/)

drop function if exists public.get_public_website_events();
drop function if exists public.get_public_archive_events();
drop function if exists public.get_public_event_by_id(uuid);

create or replace function public.extract_public_route_summaries(p_gpx jsonb)
returns jsonb
language sql
immutable
as $$
  select case
    when jsonb_typeof(p_gpx) = 'object' and jsonb_typeof(p_gpx->'routeGroups') = 'array' then
      coalesce(
        (
          select jsonb_agg(
            jsonb_build_object(
              'label', coalesce(rg->>'label', ''),
              'distanceKm', coalesce(rg->>'distanceKm', ''),
              'elevationGainM', coalesce(rg->>'elevationGainM', '')
            )
          )
          from jsonb_array_elements(p_gpx->'routeGroups') rg
        ),
        '[]'::jsonb
      )
    else '[]'::jsonb
  end;
$$;

create or replace function public.extract_has_gpx(p_gpx jsonb)
returns boolean
language sql
immutable
as $$
  select case
    when jsonb_typeof(p_gpx) = 'array' then jsonb_array_length(p_gpx) > 0
    when jsonb_typeof(p_gpx) = 'object' then
      (jsonb_typeof(p_gpx->'files') = 'array' and jsonb_array_length(p_gpx->'files') > 0)
      or (
        jsonb_typeof(p_gpx->'routeGroups') = 'array'
        and exists (
          select 1
          from jsonb_array_elements(p_gpx->'routeGroups') rg
          where coalesce(rg->>'gpxUrl', '') <> '' or coalesce(rg->>'gpxFileName', '') <> ''
        )
      )
    else false
  end;
$$;

create or replace function public.get_public_website_events()
returns table (
  id uuid,
  kind text,
  event_type_slug text,
  title text,
  description text,
  trainer_name text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_recurring boolean,
  cover_image_url text,
  landing_url text,
  pricing_mode text,
  price_regular numeric,
  price_member numeric,
  grants_shishitrail_count int,
  featured boolean,
  has_gpx boolean,
  route_summaries jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id,
    c.kind,
    coalesce(
      case when jsonb_typeof(c.gpx_files) = 'object' then c.gpx_files->>'eventTypeSlug' else null end,
      case when c.kind = 'premium_event' then 'other_events' else c.kind end
    ) as event_type_slug,
    c.title,
    c.description,
    c.trainer_name,
    c.starts_at,
    c.ends_at,
    coalesce(
      c.series_id is not null
      or (jsonb_typeof(c.gpx_files) = 'object' and coalesce((c.gpx_files->>'isRecurring')::boolean, false)),
      false
    ) as is_recurring,
    c.cover_image_url,
    c.landing_url,
    c.pricing_mode,
    c.price_regular,
    c.price_member,
    c.grants_shishitrail_count,
    c.featured,
    public.extract_has_gpx(c.gpx_files) as has_gpx,
    public.extract_public_route_summaries(c.gpx_files) as route_summaries
  from public.classes c
  where c.publish_to_website = true
    and c.status = 'scheduled'
    and c.ends_at >= now()
  order by c.starts_at asc;
$$;

create or replace function public.get_public_archive_events()
returns table (
  id uuid,
  kind text,
  event_type_slug text,
  title text,
  description text,
  trainer_name text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_recurring boolean,
  cover_image_url text,
  landing_url text,
  pricing_mode text,
  price_regular numeric,
  price_member numeric,
  grants_shishitrail_count int,
  featured boolean,
  has_gpx boolean,
  route_summaries jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id,
    c.kind,
    coalesce(
      case when jsonb_typeof(c.gpx_files) = 'object' then c.gpx_files->>'eventTypeSlug' else null end,
      case when c.kind = 'premium_event' then 'other_events' else c.kind end
    ) as event_type_slug,
    c.title,
    c.description,
    c.trainer_name,
    c.starts_at,
    c.ends_at,
    coalesce(
      c.series_id is not null
      or (jsonb_typeof(c.gpx_files) = 'object' and coalesce((c.gpx_files->>'isRecurring')::boolean, false)),
      false
    ) as is_recurring,
    c.cover_image_url,
    c.landing_url,
    c.pricing_mode,
    c.price_regular,
    c.price_member,
    c.grants_shishitrail_count,
    c.featured,
    public.extract_has_gpx(c.gpx_files) as has_gpx,
    public.extract_public_route_summaries(c.gpx_files) as route_summaries
  from public.classes c
  where c.publish_to_website = true
    and c.status = 'scheduled'
    and c.ends_at < now()
  order by c.starts_at desc
  limit 250;
$$;

create or replace function public.get_public_event_by_id(p_id uuid)
returns table (
  id uuid,
  kind text,
  event_type_slug text,
  title text,
  description text,
  trainer_name text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_recurring boolean,
  cover_image_url text,
  landing_url text,
  pricing_mode text,
  price_regular numeric,
  price_member numeric,
  grants_shishitrail_count int,
  featured boolean,
  has_gpx boolean,
  route_summaries jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id,
    c.kind,
    coalesce(
      case when jsonb_typeof(c.gpx_files) = 'object' then c.gpx_files->>'eventTypeSlug' else null end,
      case when c.kind = 'premium_event' then 'other_events' else c.kind end
    ) as event_type_slug,
    c.title,
    c.description,
    c.trainer_name,
    c.starts_at,
    c.ends_at,
    coalesce(
      c.series_id is not null
      or (jsonb_typeof(c.gpx_files) = 'object' and coalesce((c.gpx_files->>'isRecurring')::boolean, false)),
      false
    ) as is_recurring,
    c.cover_image_url,
    c.landing_url,
    c.pricing_mode,
    c.price_regular,
    c.price_member,
    c.grants_shishitrail_count,
    c.featured,
    public.extract_has_gpx(c.gpx_files) as has_gpx,
    public.extract_public_route_summaries(c.gpx_files) as route_summaries
  from public.classes c
  where c.id = p_id
    and c.publish_to_website = true
    and c.status = 'scheduled'
  limit 1;
$$;

grant execute on function public.get_public_website_events() to anon, authenticated;
grant execute on function public.get_public_archive_events() to anon, authenticated;
grant execute on function public.get_public_event_by_id(uuid) to anon, authenticated;
