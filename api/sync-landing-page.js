// Vercel Serverless Function: POST /api/sync-landing-page
// WordPress -> WeTrailApp Bridge!
// When Etty checks "הצג באפליקציית WeTrailApp" on a WordPress Landing Page,
// WordPress POSTs here to automatically create or update the event inside Supabase/WeTrailApp.
// Required Vercel Environment Variables:
//   - VITE_SUPABASE_URL (already configured)
//   - SUPABASE_SERVICE_ROLE_KEY (from Supabase -> Project Settings -> API -> service_role)
//   - WETRAIL_SYNC_SECRET (optional shared secret matching the WordPress plugin)

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-WeTrail-Secret');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const expectedSecret = (process.env.WETRAIL_SYNC_SECRET || '').trim();
    const providedSecret = String(
      req.headers['x-wetrail-secret'] || req.query?.secret || req.body?.secret || ''
    ).trim();

    if (expectedSecret && providedSecret !== expectedSecret) {
      return res.status(401).json({ ok: false, error: 'Unauthorized secret' });
    }

    const sbUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
    const sbServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    if (!sbUrl || !sbServiceKey) {
      return res.status(500).json({
        ok: false,
        error: 'חסר SUPABASE_SERVICE_ROLE_KEY בהגדרות Vercel (Environment Variables)',
      });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const landingUrl = String(body.landing_url || body.landingUrl || '').trim();
    const title = String(body.title || '').trim();
    if (!landingUrl || !title) {
      return res.status(400).json({ ok: false, error: 'Missing required fields: title, landing_url' });
    }

    const showInApp = body.show_in_app !== false && body.showInApp !== false;
    const kind = body.kind === 'shishitrail' ? 'shishitrail' : 'premium_event';
    const startsAt = body.starts_at || new Date(Date.now() + 7 * 86400000).toISOString();
    const endsAt =
      body.ends_at || new Date(new Date(startsAt).getTime() + 3 * 3600000).toISOString();

    const row = {
      kind,
      title,
      description: String(body.description || '').trim(),
      trainer_name: String(body.trainer_name || 'צוות WeTrail').trim(),
      starts_at: startsAt,
      ends_at: endsAt,
      capacity: Number(body.capacity) || 40,
      status: 'scheduled',
      cover_image_url: body.cover_image_url ? String(body.cover_image_url).trim() : null,
      registration_mode: 'external',
      landing_url: landingUrl,
      pricing_mode: kind === 'shishitrail' ? 'included_for_members' : 'paid_for_all',
      price_regular: body.price_regular ? Number(body.price_regular) : null,
      price_member: body.price_member ? Number(body.price_member) : null,
      grants_shishitrail_count: Math.max(0, Number(body.grants_shishitrail_count) || 0),
      featured: Boolean(body.featured),
      publish_to_app: showInApp,
      publish_to_website: true,
    };

    const headers = {
      apikey: sbServiceKey,
      Authorization: `Bearer ${sbServiceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    };

    // Check if an event for this landing_url already exists
    const lookupRes = await fetch(
      `${sbUrl}/rest/v1/classes?landing_url=eq.${encodeURIComponent(landingUrl)}&select=id`,
      { headers }
    );
    const existing = await lookupRes.json().catch(() => []);

    if (Array.isArray(existing) && existing.length > 0) {
      const id = existing[0].id;
      const updRes = await fetch(`${sbUrl}/rest/v1/classes?id=eq.${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(row),
      });
      const updated = await updRes.json().catch(() => ({}));
      return res.status(updRes.ok ? 200 : 500).json({ ok: updRes.ok, action: 'updated', id, data: updated });
    }

    if (!showInApp) {
      return res.status(200).json({ ok: true, action: 'skipped_unchecked' });
    }

    const insRes = await fetch(`${sbUrl}/rest/v1/classes`, {
      method: 'POST',
      headers,
      body: JSON.stringify(row),
    });
    const inserted = await insRes.json().catch(() => ({}));
    return res.status(insRes.ok ? 200 : 500).json({ ok: insRes.ok, action: 'created', data: inserted });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
