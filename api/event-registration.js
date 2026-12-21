// Vercel Serverless Function: POST /api/event-registration
// Unified Registration Hub for BOTH WeTrailApp bookings AND WordPress Landing Page forms!
// 1. Forwards every registration to Google Sheets Webhook (creating a new Sheet Tab per event name)
// 2. Sends an instant RTL Hebrew Push Email alert via Brevo to adminAlertEmail (wetrail.club@gmail.com)
// 3. Optionally logs an Admin Task in Supabase if SUPABASE_SERVICE_ROLE_KEY is configured

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  const raw = String(req.body);
  try {
    return JSON.parse(raw);
  } catch {
    // Support application/x-www-form-urlencoded (Elementor Pro Forms / CF7 / Fluent Forms)
    const params = new URLSearchParams(raw);
    const out = {};
    for (const [k, v] of params.entries()) {
      out[k] = v;
    }
    return out;
  }
}

function pickField(obj, keys) {
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
      return String(obj[k]).trim();
    }
  }
  return '';
}

function formatGenderHeb(val) {
  const v = String(val || '').trim().toLowerCase();
  if (v === 'male' || v === 'זכר' || v === 'm') return 'זכר';
  if (v === 'female' || v === 'נקבה' || v === 'f') return 'נקבה';
  if (v === 'other' || v === 'אחר') return 'אחר';
  return val || '';
}

async function fetchClubSettingsFromSupabase() {
  const url = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  if (!url || !key) return {};
  try {
    const res = await fetch(`${url}/rest/v1/settings?id=eq.1&select=texts`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!res.ok) return {};
    const rows = await res.json();
    return rows?.[0]?.texts || {};
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-WeTrail-Secret');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const raw = parseBody(req);
    // Elementor Forms sometimes nests fields inside raw.fields
    const flat =
      raw.fields && typeof raw.fields === 'object'
        ? { ...raw, ...Object.fromEntries(Object.entries(raw.fields).map(([k, v]) => [k, v?.value ?? v])) }
        : raw;

    const settingsTexts = await fetchClubSettingsFromSupabase();

    const queryEventName = String(req.query?.event || req.query?.event_name || '').trim();
    const eventName =
      pickField(flat, ['eventName', 'event_name', 'form_name', 'שם האירוע', 'אירוע', 'title']) ||
      queryEventName ||
      'אירוע WeTrail';
    const eventDate = pickField(flat, ['eventDate', 'event_date', 'תאריך האירוע', 'date']);
    const source =
      pickField(flat, ['source', 'מקור']) ||
      (queryEventName || flat.form_id || flat.form_name || flat.landing_url
        ? 'דף נחיתה באתר WeTrail'
        : 'אפליקציית WeTrailApp');

    const fullName = pickField(flat, ['fullName', 'full_name', 'name', 'שם מלא']);
    const nameParts = fullName ? fullName.split(/\s+/) : [];
    const firstName =
      pickField(flat, ['firstName', 'first_name', 'fname', 'שם פרטי']) || nameParts[0] || '';
    const lastName =
      pickField(flat, ['lastName', 'last_name', 'lname', 'שם משפחה']) ||
      (nameParts.length > 1 ? nameParts.slice(1).join(' ') : '');
    const phone = pickField(flat, ['phone', 'tel', 'mobile', 'טלפון', 'טלפון נייד']);
    const email = pickField(flat, ['email', 'אימייל', 'מייל', 'דוא"ל']);
    const nationalId = pickField(flat, ['nationalId', 'national_id', 'tz', 'id_number', 'תעודת זהות', 'ת"ז']);
    const address = pickField(flat, ['address', 'street', 'כתובת']);
    const city = pickField(flat, ['city', 'עיר', 'יישוב']);
    const gender = formatGenderHeb(pickField(flat, ['gender', 'מגדר', 'מין']));
    const birthDate = pickField(flat, ['birthDate', 'birth_date', 'dob', 'תאריך לידה']);
    const shirtSize = pickField(flat, ['shirtSize', 'shirt_size', 'מידת חולצה', 'חולצה']);
    const entryType = pickField(flat, ['entryType', 'entry_type', 'סוג כניסה', 'מסלול', 'תשלום']);
    const notes = pickField(flat, ['notes', 'message', 'comment', 'הערות']);

    // Collect any extra custom form fields (e.g. from landing pages) so Google Sheets creates columns for them
    const knownKeys = new Set([
      'eventName', 'event_name', 'form_name', 'form_id', 'שם האירוע', 'אירוע', 'title',
      'eventDate', 'event_date', 'תאריך האירוע', 'date', 'source', 'מקור',
      'fullName', 'full_name', 'name', 'שם מלא',
      'firstName', 'first_name', 'fname', 'שם פרטי',
      'lastName', 'last_name', 'lname', 'שם משפחה',
      'phone', 'tel', 'mobile', 'טלפון', 'טלפון נייד',
      'email', 'אימייל', 'מייל', 'דוא"ל',
      'nationalId', 'national_id', 'tz', 'id_number', 'תעודת זהות', 'ת"ז',
      'address', 'street', 'כתובת', 'city', 'עיר', 'יישוב',
      'gender', 'מגדר', 'מין', 'birthDate', 'birth_date', 'dob', 'תאריך לידה',
      'shirtSize', 'shirt_size', 'מידת חולצה', 'חולצה',
      'entryType', 'entry_type', 'סוג כניסה', 'מסלול', 'תשלום',
      'notes', 'message', 'comment', 'הערות',
      'googleSheetsWebhookUrl', 'toEmail', 'secret', 'fields', 'extraFields', 'isTest',
    ]);

    const extraFields = { ...(flat.extraFields && typeof flat.extraFields === 'object' ? flat.extraFields : {}) };
    for (const [k, v] of Object.entries(flat)) {
      if (knownKeys.has(k) || v === undefined || v === null || typeof v === 'object') continue;
      const strVal = String(v).trim();
      if (strVal) extraFields[k] = strVal;
    }

    const registeredAt = new Date().toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem' });
    const displayName = `${firstName} ${lastName}`.trim() || fullName || email || 'נרשם חדש';

    const sheetPayload = {
      registeredAt,
      source,
      eventName,
      eventDate,
      firstName,
      lastName,
      phone,
      email,
      nationalId,
      address,
      city,
      genderLabel: gender,
      birthDate,
      shirtSize,
      entryType,
      notes,
      extraFields,
    };

    // 1. Forward to Google Sheets Webhook (creates new tab per eventName!)
    const sheetsWebhookUrl = (
      flat.googleSheetsWebhookUrl ||
      settingsTexts.googleSheetsWebhookUrl ||
      process.env.GOOGLE_SHEETS_WEBHOOK_URL ||
      ''
    ).trim();

    let sheetsResult = { ok: false, skipped: true, reason: 'לא הוגדרה כתובת Google Sheets Webhook' };
    if (sheetsWebhookUrl) {
      try {
        const gsRes = await fetch(sheetsWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sheetPayload),
          redirect: 'follow',
        });
        const gsText = await gsRes.text();
        try {
          sheetsResult = JSON.parse(gsText);
        } catch {
          sheetsResult = { ok: gsRes.ok, rawStatus: gsRes.status };
        }
      } catch (err) {
        sheetsResult = { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    }

    // 2. Send instant Push Email notification via Brevo
    const brevoApiKey = (process.env.BREVO_API_KEY || '').trim();
    const senderEmail = process.env.SENDER_EMAIL || 'wetrail.club@gmail.com';
    const senderName = process.env.SENDER_NAME || 'WeTrail Club';
    const toEmail = (
      flat.toEmail ||
      settingsTexts.adminAlertEmail ||
      process.env.ADMIN_ALERT_EMAIL ||
      'wetrail.club@gmail.com'
    ).trim();

    let emailResult = { ok: false, skipped: true, error: 'לא הוגדר BREVO_API_KEY ב-Vercel' };
    if (brevoApiKey && brevoApiKey.startsWith('xsmtpsib-')) {
      emailResult = {
        ok: false,
        error:
          'ב-Vercel הוזן מפתח SMTP (xsmtpsib) במקום API Key — יש ליצור ב-Brevo תחת לשונית API Keys מפתח שמתחיל ב-xkeysib',
      };
    } else if (brevoApiKey) {
      const subject = `${flat.isTest ? '🧪 בדיקת רישום · ' : '🏃 רישום חדש ל-'}${eventName} – ${displayName} | WeTrail`;
      const rows = [
        ['שם האירוע', eventName],
        ['מקור הרישום', source],
        ['תאריך ושעה', registeredAt],
        ['שם פרטי', firstName],
        ['שם משפחה', lastName],
        ['טלפון', phone],
        ['אימייל', email],
        ['תעודת זהות', nationalId],
        ['כתובת ועיר', [address, city].filter(Boolean).join(', ')],
        ['מגדר', gender],
        ['תאריך לידה', birthDate],
        ['מידת חולצה', shirtSize],
        ['סוג כניסה / תשלום', entryType],
        ['הערות', notes],
        ...Object.entries(extraFields),
      ].filter(([, val]) => Boolean(val));

      const tableRowsHtml = rows
        .map(
          ([label, val]) => `
            <tr>
              <td style="padding:7px 10px;border-bottom:1px solid #eadfd9;font-weight:bold;color:#110840;width:36%;">${escapeHtml(label)}</td>
              <td style="padding:7px 10px;border-bottom:1px solid #eadfd9;color:#2b234d;">${escapeHtml(val)}</td>
            </tr>
          `
        )
        .join('');

      const htmlContent = `
        <div dir="rtl" style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;color:#110840;line-height:1.55;">
          <div style="background:#110840;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0;">
            <h2 style="margin:0;font-size:19px;">${escapeHtml(subject)}</h2>
          </div>
          <div style="background:#FDF1ED;padding:18px 22px;border:1px solid #e5d8d2;border-radius:0 0 12px 12px;">
            <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden;">
              ${tableRowsHtml}
            </table>
            <p style="font-size:13px;color:#4B476A;margin-top:14px;">
              📊 סטטוס Google Sheets: <strong>${
                sheetsResult.ok
                  ? `נשמר בגיליון "${escapeHtml(sheetsResult.sheetName || eventName)}" ✓`
                  : sheetsResult.skipped
                    ? 'לא מחובר עדיין (הגדירי כתובת Webhook בהגדרות האפליקציה)'
                    : 'שגיאה בסנכרון לגיליון'
              }</strong>
            </p>
            <p style="margin-top:16px;">
              <a href="https://we-trail-app.vercel.app" style="display:inline-block;background:#E4705A;color:#110840;font-weight:bold;padding:10px 18px;border-radius:8px;text-decoration:none;">
                פתיחת פאנל הניהול של WeTrail
              </a>
            </p>
          </div>
        </div>
      `;

      try {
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
        const bData = await brevoRes.json().catch(() => ({}));
        emailResult = { ok: brevoRes.ok, toEmail, error: brevoRes.ok ? undefined : bData?.message };
      } catch (err) {
        emailResult = { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    }

    // 3. Optional: record admin alert task in Supabase if service role key is set
    const sbUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
    const sbServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    if (sbUrl && sbServiceKey && !flat.isTest) {
      await fetch(`${sbUrl}/rest/v1/admin_tasks`, {
        method: 'POST',
        headers: {
          apikey: sbServiceKey,
          Authorization: `Bearer ${sbServiceKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'new_event_registration',
          title: `🏃 רישום חדש ל-${eventName} – ${displayName} (${source})`,
          status: 'open',
        }),
      }).catch(() => undefined);
    }

    return res.status(200).json({
      ok: true,
      eventName,
      sheets: sheetsResult,
      email: emailResult,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
