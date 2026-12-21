// Vercel Serverless Function: POST /api/notify-admin
// Sends real-time RTL Hebrew email alerts to the club admin via Brevo Transactional Email API
// Required Vercel Environment Variable: BREVO_API_KEY

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const brevoApiKey = (process.env.BREVO_API_KEY || '').trim();
    const senderEmail = process.env.SENDER_EMAIL || 'wetrail.club@gmail.com';
    const senderName = process.env.SENDER_NAME || 'WeTrail Club';

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const toEmail = (body.toEmail || process.env.ADMIN_ALERT_EMAIL || 'wetrail.club@gmail.com').trim();
    const event = body.event || 'health_declaration';

    if (!brevoApiKey) {
      return res.status(200).json({
        ok: false,
        missingKey: true,
        error: 'עדיין לא הוגדר BREVO_API_KEY ב-Vercel (Settings → Environment Variables)',
      });
    }

    if (brevoApiKey.startsWith('xsmtpsib-')) {
      return res.status(200).json({
        ok: false,
        error:
          'ב-Vercel הוזן מפתח SMTP (xsmtpsib) במקום API Key — יש ליצור ב-Brevo תחת SMTP & API → לשונית API Keys מפתח שמתחיל ב-xkeysib',
      });
    }

    let subject = '';
    let htmlContent = '';

    if (event === 'test_alert') {
      subject = '✅ בדיקת התראות WeTrail — החיבור למייל פעיל!';
      htmlContent = `
        <div dir="rtl" style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#110840;line-height:1.6;">
          <div style="background:#110840;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0;">
            <h2 style="margin:0;font-size:20px;">✅ התראות המייל של WeTrail פועלות!</h2>
          </div>
          <div style="background:#FDF1ED;padding:20px 22px;border:1px solid #e5d8d2;border-radius:0 0 12px 12px;">
            <p>היי אתי,</p>
            <p>מייל הבדיקה הזה הגיע בהצלחה אל <strong>${toEmail}</strong>.</p>
            <p>מעתה, בכל פעם שמתאמן חדש ממלא הצהרת בריאות באפליקציה — תקבלי לכאן מייל מסודר עם כל התשובות שלו והדגשה אדומה במקרה של דגל רפואי.</p>
            <p style="margin-top:18px;">
              <a href="https://we-trail-app.vercel.app" style="display:inline-block;background:#E4705A;color:#110840;font-weight:bold;padding:10px 18px;border-radius:8px;text-decoration:none;">
                פתיחת פאנל הניהול של WeTrail
              </a>
            </p>
          </div>
        </div>
      `;
    } else {
      const memberName = body.memberName || 'מתאמן חדש';
      const memberEmail = body.memberEmail || '';
      const memberPhone = body.memberPhone || '';
      const hasFlags = Boolean(body.hasFlags);
      const responses = Array.isArray(body.answers?.responses) ? body.answers.responses : [];
      const notes = body.answers?.notes || '';

      subject = hasFlags
        ? `⚠️ דגל רפואי בהצהרת בריאות – ${memberName} | WeTrail`
        : `הצהרת בריאות חדשה – ${memberName} | WeTrail`;

      const answersHtml =
        responses.length > 0
          ? responses
              .map(
                (r, i) =>
                  `<li style="margin-bottom:6px;">${i + 1}. ${escapeHtml(r.questionText)}: <strong style="color:${
                    r.answer ? '#C62828' : '#1B5E20'
                  }">${r.answer ? 'כן ⚠️' : 'לא'}</strong></li>`
              )
              .join('')
          : `<li>סטטוס דגל רפואי: <strong>${hasFlags ? 'כן ⚠️' : 'לא'}</strong></li>`;

      htmlContent = `
        <div dir="rtl" style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#110840;line-height:1.6;">
          <div style="background:#110840;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0;">
            <h2 style="margin:0;font-size:20px;">${escapeHtml(subject)}</h2>
          </div>
          <div style="background:#FDF1ED;padding:20px 22px;border:1px solid #e5d8d2;border-radius:0 0 12px 12px;">
            <p><strong>שם המתאמן/ת:</strong> ${escapeHtml(memberName)}</p>
            <p><strong>אימייל:</strong> ${escapeHtml(memberEmail)} | <strong>טלפון:</strong> ${escapeHtml(memberPhone || 'לא הוזן')}</p>
            <p><strong>סטטוס:</strong> ${
              hasFlags
                ? '<span style="color:#C62828;font-weight:bold;">⚠️ סומן "כן" באחת השאלות — נדרשת בדיקה</span>'
                : '<span style="color:#1B5E20;font-weight:bold;">תקין ✓ ללא דגלים רפואיים</span>'
            }</p>
            <hr style="border:none;border-top:1px solid #e0d3cd;margin:14px 0;" />
            <p><strong>תשובות המתאמן/ת:</strong></p>
            <ul style="padding-right:18px;">${answersHtml}</ul>
            ${
              notes
                ? `<p style="background:#fff;padding:10px;border-radius:8px;border-right:4px solid #C62828;"><strong>הערות המתאמן:</strong> ${escapeHtml(notes)}</p>`
                : ''
            }
            <p style="margin-top:18px;">
              <a href="https://we-trail-app.vercel.app" style="display:inline-block;background:#E4705A;color:#110840;font-weight:bold;padding:10px 18px;border-radius:8px;text-decoration:none;">
                צפייה בפאנל הניהול של WeTrail
              </a>
            </p>
          </div>
        </div>
      `;
    }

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

    const data = await brevoRes.json().catch(() => ({}));
    if (!brevoRes.ok) {
      return res.status(200).json({
        ok: false,
        error: data?.message || `Brevo החזיר שגיאה (${brevoRes.status})`,
      });
    }

    return res.status(200).json({ ok: true, toEmail, messageId: data?.messageId });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
