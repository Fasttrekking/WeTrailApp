// Vercel Serverless Function: GET /api/public-events
// Public CORS-enabled feed for WordPress site (wetrail.co.il).
// Returns ONLY upcoming events marked publish_to_website = true (ShishiTrail & non-routine / Landing Page events)
// STRICTLY excludes meeting_point, waze_url, and gpx_files (which remain gated inside WeTrailApp!).

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const sbUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
    const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
    if (!sbUrl || !sbKey) {
      return res.status(200).json({ events: [], note: 'Supabase env not configured' });
    }

    const nowIso = new Date().toISOString();
    const selectCols = [
      'id',
      'kind',
      'title',
      'description',
      'trainer_name',
      'starts_at',
      'ends_at',
      'is_recurring',
      'cover_image_url',
      'landing_url',
      'pricing_mode',
      'price_regular',
      'price_member',
      'grants_shishitrail_count',
      'featured',
    ].join(',');

    const query = `${sbUrl}/rest/v1/classes?select=${selectCols}&publish_to_website=eq.true&status=eq.scheduled&ends_at=gte.${encodeURIComponent(
      nowIso
    )}&order=starts_at.asc`;

    const sbRes = await fetch(query, {
      headers: {
        apikey: sbKey,
        Authorization: `Bearer ${sbKey}`,
      },
    });
    const events = await sbRes.json().catch(() => []);
    return res.status(200).json({ events: Array.isArray(events) ? events : [] });
  } catch (err) {
    return res.status(500).json({
      events: [],
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
