// Vercel Serverless Function: GET/POST /api/upay-webhook
// Receives real-time IPN / Notify callbacks from UPay Israel payment pages!
// Supports GET query params, POST application/x-www-form-urlencoded, and POST JSON.
// 1. Records every payment in Supabase `payments` table (idempotent by upay_tx_id)
// 2. Auto-matches member by email or normalized Israeli phone
// 3. Auto-activates matching Subscription Plan, Punch Card, or Premium Event + ShishiTrail Gifts
// 4. Sends instant Brevo Push Email confirmation to admin (wetrail.club@gmail.com)

function normalizePhone(raw) {
  if (!raw) return '';
  const digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('972')) return '0' + digits.slice(3);
  return digits;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parsePayload(req) {
  const out = {};
  if (req.query && typeof req.query === 'object') {
    for (const [k, v] of Object.entries(req.query)) {
      out[k.toLowerCase()] = Array.isArray(v) ? String(v[0] ?? '') : String(v ?? '');
    }
  }
  if (req.body) {
    if (typeof req.body === 'object') {
      for (const [k, v] of Object.entries(req.body)) {
        out[k.toLowerCase()] = String(v ?? '');
      }
    } else {
      const raw = String(req.body);
      try {
        const parsed = JSON.parse(raw);
        for (const [k, v] of Object.entries(parsed)) {
          out[k.toLowerCase()] = String(v ?? '');
        }
      } catch {
        const params = new URLSearchParams(raw);
        for (const [k, v] of params.entries()) {
          out[k.toLowerCase()] = v;
        }
      }
    }
  }
  return out;
}

function pick(obj, keys) {
  for (const k of keys) {
    const v = obj[k.toLowerCase()];
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      return String(v).trim();
    }
  }
  return '';
}

async function sbFetch(sbUrl, sbKey, path, options = {}) {
  const res = await fetch(`${sbUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: sbKey,
      Authorization: `Bearer ${sbKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

async function sendAdminPaymentEmail({
  toEmail,
  txId,
  amount,
  payerName,
  email,
  phone,
  productCode,
  matchedSummary,
  statusLabel,
  rawPayload,
}) {
  const apiKey = (process.env.BREVO_API_KEY || '').trim();
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || 'wetrail.club@gmail.com').trim();
  if (!apiKey || apiKey.startsWith('xsmtpsib-')) return { ok: false, reason: 'missing_brevo_key' };

  const html = `
    <div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e0f0;border-radius:10px;overflow:hidden;">
      <div style="background:#100836;color:#fff;padding:18px 22px;">
        <h2 style="margin:0;font-size:20px;">💰 WeTrail · התראת תשלום מ-UPay</h2>
        <div style="color:#ffd9cf;font-size:13px;margin-top:4px;">סטטוס: ${escapeHtml(statusLabel)}</div>
      </div>
      <div style="padding:20px 22px;color:#100836;line-height:1.7;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;font-weight:bold;">סכום:</td><td>₪${escapeHtml(amount)}</td></tr>
          <tr><td style="padding:6px 0;font-weight:bold;">שם משלם:</td><td>${escapeHtml(payerName || 'לא צוין')}</td></tr>
          <tr><td style="padding:6px 0;font-weight:bold;">אימייל:</td><td dir="ltr">${escapeHtml(email || 'לא צוין')}</td></tr>
          <tr><td style="padding:6px 0;font-weight:bold;">טלפון:</td><td dir="ltr">${escapeHtml(phone || 'לא צוין')}</td></tr>
          <tr><td style="padding:6px 0;font-weight:bold;">קוד מוצר / דף:</td><td dir="ltr">${escapeHtml(productCode || 'ללא')}</td></tr>
          <tr><td style="padding:6px 0;font-weight:bold;">מזהה עסקה (UPay):</td><td dir="ltr">${escapeHtml(txId)}</td></tr>
          <tr><td style="padding:6px 0;font-weight:bold;">שיוך אוטומטי במערכת:</td><td><strong>${escapeHtml(matchedSummary)}</strong></td></tr>
        </table>
        <details style="margin-top:14px;font-size:12px;color:#4b476a;">
          <summary style="cursor:pointer;">נתונים גולמיים שהתקבלו מ-UPay</summary>
          <pre dir="ltr" style="background:#f5f2fb;padding:10px;overflow:auto;">${escapeHtml(
            JSON.stringify(rawPayload, null, 2)
          )}</pre>
        </details>
      </div>
    </div>
  `;

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'WeTrail UPay', email: senderEmail },
        to: [{ email: toEmail }],
        subject: `WeTrail · התקבל תשלום UPay ₪${amount} (${payerName || email || txId})`,
        htmlContent: html,
      }),
    });
    return { ok: res.ok };
  } catch {
    return { ok: false };
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-UPay-Secret');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const payload = parsePayload(req);

    // Optional shared secret verification (if UPAY_WEBHOOK_SECRET is configured in Vercel)
    const expectedSecret = (process.env.UPAY_WEBHOOK_SECRET || '').trim();
    const providedSecret = String(req.headers['x-upay-secret'] || payload.secret || '').trim();
    if (expectedSecret && providedSecret !== expectedSecret) {
      return res.status(401).json({ ok: false, error: 'Unauthorized UPay webhook secret' });
    }

    // Ping/health check when opening URL in browser without payment params
    if (Object.keys(payload).filter((k) => k !== 'secret').length === 0) {
      return res.status(200).json({
        ok: true,
        service: 'WeTrail UPay Webhook',
        ready: true,
        version: '2026-12-31-v2',
        hasSupabaseUrl: Boolean(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL),
        hasServiceRoleKey: Boolean((process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim()),
      });
    }

    const txId =
      pick(payload, [
        'transactionid',
        'transaction_id',
        'tx_id',
        'providerconfirmationnumber',
        'confirmationcode',
        'dealid',
        'uid',
        'upay_tx_id',
      ]) || `upay-${Date.now()}`;

    const rawStatus = pick(payload, [
      'errordescription',
      'providererrordescription',
      'providererrorcode',
      'status',
      'response_code',
      'returncode',
      'errormessage',
      'result',
    ]).toLowerCase();

    const isApproved =
      !rawStatus ||
      ['approved', 'success', 'paid', '000', '0', 'ok', 'completed', 'true'].includes(rawStatus);

    const amount =
      Number(pick(payload, ['amount', 'depositamount', 'sum', 'total', 'price', 'payment_sum']) || 0) || 0;
    const email = pick(payload, [
      'email',
      'customer_email',
      'customeremail',
      'clientemail',
      'mail',
    ]).toLowerCase();
    const phone = normalizePhone(
      pick(payload, [
        'cellphonenotify',
        'phone',
        'cellphone',
        'customer_phone',
        'customerphone',
        'mobile',
        'tel',
      ])
    );
    const nationalId = pick(payload, ['identitynumber', 'national_id', 'tz', 'idnumber']).replace(
      /\D/g,
      ''
    );
    const payerName = pick(payload, [
      'cardownername',
      'customername',
      'customer_name',
      'fullname',
      'full_name',
      'name',
      'clientname',
    ]);
    const productDescription = pick(payload, ['productdescription', 'description']);
    const productCode = pick(payload, [
      'product_code',
      'productcode',
      'item_id',
      'itemid',
      'page_id',
      'pageid',
      'product',
      'custom1',
      'param1',
      'productdescription',
      'description',
    ]);
    const orderRef = pick(payload, [
      'providerconfirmationnumber',
      'depositcashierid',
      'order_ref',
      'order_id',
      'orderid',
      'invoiceid',
      'custom2',
    ]);
    const last4 = pick(payload, [
      'fourdigits',
      'last4',
      'last4digits',
      'card_suffix',
      'cardsuffix',
    ]).slice(-4);
    const receiptUrl = pick(payload, ['receipt_url', 'invoice_url', 'documenturl', 'receipt']) || null;

    const sbUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
    const sbKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    const adminEmail = (process.env.ADMIN_ALERT_EMAIL || 'wetrail.club@gmail.com').trim();

    let matchedSummary = 'נרשם למייל (טרם הוגדר SUPABASE_SERVICE_ROLE_KEY ב-Vercel לשמירה אוטומטית ב-DB)';
    let paymentStatus = isApproved ? 'unmatched' : 'failed';

    if (sbUrl && sbKey) {
      // 1. Idempotency check
      const dupCheck = await sbFetch(
        sbUrl,
        sbKey,
        `payments?upay_tx_id=eq.${encodeURIComponent(txId)}&select=id&limit=1`
      );
      if (dupCheck.ok && Array.isArray(dupCheck.data) && dupCheck.data.length > 0) {
        return res.status(200).json({ ok: true, duplicate: true, txId });
      }

      // 2. Match member by email (primary) -> phone (cellphonenotify) -> national_id (identitynumber)
      let memberId = null;
      if (email) {
        const mRes = await sbFetch(
          sbUrl,
          sbKey,
          `members?email=ilike.${encodeURIComponent(email)}&select=id,name&limit=1`
        );
        if (mRes.ok && mRes.data?.[0]?.id) memberId = mRes.data[0].id;
      }
      if (!memberId && phone) {
        const mRes = await sbFetch(
          sbUrl,
          sbKey,
          `members?phone=eq.${encodeURIComponent(phone)}&select=id,name&limit=1`
        );
        if (mRes.ok && mRes.data?.[0]?.id) memberId = mRes.data[0].id;
      }
      if (!memberId && nationalId) {
        const mRes = await sbFetch(
          sbUrl,
          sbKey,
          `members?national_id=eq.${encodeURIComponent(nationalId)}&select=id,name&limit=1`
        );
        if (mRes.ok && mRes.data?.[0]?.id) memberId = mRes.data[0].id;
      }

      // 3. Match Plan or Premium Event by productCode
      let matchedPlan = null;
      let matchedClass = null;
      if (isApproved && productCode) {
        const pRes = await sbFetch(
          sbUrl,
          sbKey,
          `plans?upay_product_code=eq.${encodeURIComponent(productCode)}&select=id,name,type,punch_count&limit=1`
        );
        if (pRes.ok && pRes.data?.[0]) {
          matchedPlan = pRes.data[0];
        } else {
          const cRes = await sbFetch(
            sbUrl,
            sbKey,
            `classes?or=(upay_product_code_regular.eq.${encodeURIComponent(
              productCode
            )},upay_product_code_member.eq.${encodeURIComponent(
              productCode
            )})&select=id,title,grants_shishitrail_count,grants_shishitrail_valid_days&limit=1`
          );
          if (cRes.ok && cRes.data?.[0]) matchedClass = cRes.data[0];
        }
      }

      let subscriptionId = null;
      if (isApproved && memberId && matchedPlan) {
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        const subRes = await sbFetch(sbUrl, sbKey, 'subscriptions', {
          method: 'POST',
          body: JSON.stringify({
            member_id: memberId,
            plan_id: matchedPlan.id,
            status: 'active',
            payment_verified: true,
            start_date: new Date().toISOString().slice(0, 10),
            paid_through: nextMonth.toISOString(),
            next_charge_date: matchedPlan.type.startsWith('monthly')
              ? nextMonth.toISOString().slice(0, 10)
              : null,
            punches_remaining:
              matchedPlan.type === 'punch_card'
                ? matchedPlan.punch_count
                : matchedPlan.type === 'single'
                  ? matchedPlan.punch_count || 1
                  : null,
          }),
        });
        if (subRes.ok && subRes.data?.[0]?.id) {
          subscriptionId = subRes.data[0].id;
          paymentStatus = 'auto_verified';
          matchedSummary = `אומת אוטומטית! נפתח מנוי "${matchedPlan.name}"`;
        }
      } else if (isApproved && memberId && matchedClass) {
        await sbFetch(sbUrl, sbKey, 'bookings', {
          method: 'POST',
          body: JSON.stringify({
            class_id: matchedClass.id,
            member_id: memberId,
            entry_type: 'single_paid',
            status: 'booked',
          }),
        });
        if ((matchedClass.grants_shishitrail_count || 0) > 0) {
          const validUntil = new Date(
            Date.now() + (matchedClass.grants_shishitrail_valid_days || 90) * 86400000
          ).toISOString();
          await sbFetch(sbUrl, sbKey, 'gift_entitlements', {
            method: 'POST',
            body: JSON.stringify({
              member_id: memberId,
              source_type: 'premium_event',
              source_class_id: matchedClass.id,
              label: `מתנת שישיטרייל · ${matchedClass.title}`,
              total_count: matchedClass.grants_shishitrail_count,
              remaining_count: matchedClass.grants_shishitrail_count,
              valid_until: validUntil,
            }),
          });
        }
        paymentStatus = 'auto_verified';
        matchedSummary = `אומת אוטומטית! נרשם לאירוע "${matchedClass.title}"`;
      } else if (isApproved) {
        paymentStatus = 'unmatched';
        matchedSummary = memberId
          ? `זוהה מתאמן אך קוד המוצר (${productCode || 'ריק'}) לא משויך — ממתין לשיוך ידני בלשונית UPay`
          : `נרשם בטבלת תשלומים (ממתין לשיוך ידני בלשונית UPay ותשלומים)`;
      } else {
        paymentStatus = 'failed';
        matchedSummary = 'חיוב נכשל — נרשם למעקב';
      }

      // 4. Always record payment in `payments` table!
      const payRes = await sbFetch(sbUrl, sbKey, 'payments', {
        method: 'POST',
        body: JSON.stringify({
          upay_tx_id: txId,
          order_ref: orderRef || null,
          member_id: memberId,
          subscription_id: subscriptionId,
          class_id: matchedClass?.id || null,
          amount,
          last4: last4 || null,
          payer_email: email || null,
          payer_phone: phone || null,
          upay_product_code: productCode || null,
          receipt_url: receiptUrl,
          status: paymentStatus,
          raw_payload: payload,
          matched_at: paymentStatus === 'auto_verified' ? new Date().toISOString() : null,
        }),
      });
      if (!payRes.ok) {
        matchedSummary = `שגיאת שמירה ל-Supabase (${payRes.status}): ${JSON.stringify(payRes.data)}`;
      }
      var dbSaved = payRes.ok;
      var dbError = payRes.ok ? null : payRes.data;
    }

    // 5. Instant Push Email alert to Etty
    const emailRes = await sendAdminPaymentEmail({
      toEmail: adminEmail,
      txId,
      amount,
      payerName,
      email,
      phone,
      productCode: productDescription
        ? `${productCode} (${productDescription})`
        : productCode,
      matchedSummary,
      statusLabel: isApproved ? 'אושר' : `נכשל (${rawStatus})`,
      rawPayload: payload,
    });

    return res.status(200).json({
      ok: true,
      txId,
      status: paymentStatus,
      matchedSummary,
      dbSaved: Boolean(sbUrl && sbKey && dbSaved),
      ...(dbError ? { dbError } : {}),
      emailAlertSent: emailRes.ok,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
