// Supabase Edge Function: notify-admin
// Sends real-time email alerts to the club admin via Brevo Transactional Email API
// Required Supabase Secret: BREVO_API_KEY (from Brevo -> SMTP & API -> API Keys)

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface HealthAnswerItem {
  questionId: string;
  questionText: string;
  answer: boolean;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const brevoApiKey = Deno.env.get('BREVO_API_KEY');
    const senderEmail = Deno.env.get('SENDER_EMAIL') || 'wetrail.club@gmail.com';
    const senderName = Deno.env.get('SENDER_NAME') || 'WeTrail Club';

    const payload = await req.json();
    const toEmail: string = payload.toEmail || senderEmail;
    const memberName: string = payload.memberName || 'מתאמן חדש';
    const memberEmail: string = payload.memberEmail || '';
    const memberPhone: string = payload.memberPhone || '';
    const hasFlags = Boolean(payload.hasFlags);
    const responses: HealthAnswerItem[] = Array.isArray(payload.answers?.responses)
      ? payload.answers.responses
      : [];
    const notes: string = payload.answers?.notes || '';

    if (!brevoApiKey) {
      return new Response(
        JSON.stringify({ ok: false, skipped: true, reason: 'BREVO_API_KEY not configured' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const subject = hasFlags
      ? `⚠️ דגל רפואי בהצהרת בריאות – ${memberName} | WeTrail`
      : `הצהרת בריאות חדשה – ${memberName} | WeTrail`;

    const answersHtml = responses.length > 0
      ? responses
          .map(
            (r, i) =>
              `<li style="margin-bottom:6px;">${i + 1}. ${r.questionText}: <strong style="color:${
                r.answer ? '#C62828' : '#1B5E20'
              }">${r.answer ? 'כן ⚠️' : 'לא'}</strong></li>`
          )
          .join('')
      : `<li>סטטוס דגל רפואי: <strong>${hasFlags ? 'כן ⚠️' : 'לא'}</strong></li>`;

    const htmlContent = `
      <div dir="rtl" style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#110840;line-height:1.6;">
        <div style="background:#110840;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0;">
          <h2 style="margin:0;font-size:20px;">${subject}</h2>
        </div>
        <div style="background:#FDF1ED;padding:20px 22px;border:1px solid #e5d8d2;border-radius:0 0 12px 12px;">
          <p><strong>שם המתאמן/ת:</strong> ${memberName}</p>
          <p><strong>אימייל:</strong> ${memberEmail} | <strong>טלפון:</strong> ${memberPhone || 'לא הוזן'}</p>
          <p><strong>סטטוס:</strong> ${
            hasFlags
              ? '<span style="color:#C62828;font-weight:bold;">⚠️ סומן "כן" באחת השאלות — נדרשת בדיקה</span>'
              : '<span style="color:#1B5E20;font-weight:bold;">תקין ✓ ללא דגלים רפואיים</span>'
          }</p>
          <hr style="border:none;border-top:1px solid #e0d3cd;margin:14px 0;" />
          <p><strong>תשובות המתאמן/ת:</strong></p>
          <ul style="padding-right:18px;">${answersHtml}</ul>
          ${notes ? `<p style="background:#fff;padding:10px;border-radius:8px;border-right:4px solid #C62828;"><strong>הערות המתאמן:</strong> ${notes}</p>` : ''}
          <p style="margin-top:18px;">
            <a href="https://we-trail-app.vercel.app" style="display:inline-block;background:#E4705A;color:#110840;font-weight:bold;padding:10px 18px;border-radius:8px;text-decoration:none;">
              פתיחת פאנל הניהול של WeTrail
            </a>
          </p>
        </div>
      </div>
    `;

    const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': brevoApiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: toEmail }],
        subject,
        htmlContent,
      }),
    });

    const data = await brevoRes.json();
    return new Response(JSON.stringify({ ok: brevoRes.ok, data }), {
      status: brevoRes.ok ? 200 : 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
