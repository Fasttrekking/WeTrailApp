// Vercel Serverless Function: GET /api/public-events
// Public CORS-enabled feed for WeTrailSite (wetrail.co.il).
// Supports:
//   - GET /api/public-events                 -> upcoming public events
//   - GET /api/public-events?scope=archive   -> past public archive events
//   - GET /api/public-events?id=<uuid>       -> single event partial preview
// STRICTLY excludes meeting_point, waze_url, and raw GPX file URLs/contents!

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const sbUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
    const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
    if (!sbUrl || !sbKey) {
      return res.status(200).json({ events: [], note: 'Supabase env not configured' });
    }

    const scope = String(req.query?.scope || 'upcoming').trim();
    const eventId = String(req.query?.id || '').trim();

    if (eventId) {
      const rpcRes = await fetch(`${sbUrl}/rest/v1/rpc/get_public_event_by_id`, {
        method: 'POST',
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ p_id: eventId }),
      });
      if (rpcRes.ok) {
        const rows = await rpcRes.json().catch(() => []);
        return res.status(200).json({ event: Array.isArray(rows) ? rows[0] || null : null });
      }
      return res.status(200).json({ event: null });
    }

    const rpcName = scope === 'archive' ? 'get_public_archive_events' : 'get_public_website_events';
    const rpcRes = await fetch(`${sbUrl}/rest/v1/rpc/${rpcName}`, {
      method: 'POST',
      headers: {
        apikey: sbKey,
        Authorization: `Bearer ${sbKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });

    if (rpcRes.ok) {
      const rpcEvents = await rpcRes.json().catch(() => null);
      if (Array.isArray(rpcEvents)) {
        return res.status(200).json({ events: rpcEvents });
      }
    }

    return res.status(200).json({ events: [] });
  } catch (err) {
    return res.status(500).json({
      events: [],
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
