-- 007_public_events_rpc.sql
-- Safe public RPC for WeTrailSite Calendar & Homepage!
-- Exposes ONLY upcoming events marked publish_to_website = true and status = 'scheduled'.
-- STRICTLY NEVER exposes meeting_point, waze_url, or gpx_files (which remain gated inside WeTrailApp).

create or replace function public.get_public_website_events()
returns table (
  id uuid,
  kind text,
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
  featured boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id,
    c.kind,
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
    c.featured
  from public.classes c
  where c.publish_to_website = true
    and c.status = 'scheduled'
    and c.ends_at >= now()
  order by c.starts_at asc;
$$;

grant execute on function public.get_public_website_events() to anon, authenticated;
