// Supabase Edge Function: public-events
// Public read-only feed for the WordPress website Events Calendar.
// STRICTLY excludes gated fields (meeting_point, waze_url, gpx_files)!

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  const { data, error } = await supabase
    .from('classes')
    .select(
      'id, kind, title, description, starts_at, ends_at, cover_image_url, landing_url, registration_mode, price_regular, price_member, grants_shishitrail_count, featured'
    )
    .eq('publish_to_website', true)
    .eq('status', 'scheduled')
    .gte('ends_at', new Date().toISOString())
    .order('starts_at', { ascending: true });

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ events: data ?? [] }), {
    status: 200,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=60',
    },
  });
});
