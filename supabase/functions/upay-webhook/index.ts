// Supabase Edge Function: upay-webhook
// Receives real-time IPN/Webhook notifications from UPay on payment approval / renewal / failure.
// Automatically unlocks the member's subscription, punch card, or Premium Event + ShishiTrail gifts.
//
// Deploy: supabase functions deploy upay-webhook --no-verify-jwt
// Required Secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, UPAY_WEBHOOK_SECRET

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-upay-secret',
};

function normalizePhone(raw: string | undefined | null): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('972')) return '0' + digits.slice(3);
  return digits;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 1. Verify webhook authenticity via shared secret header or query token
    const expectedSecret = Deno.env.get('UPAY_WEBHOOK_SECRET');
    const url = new URL(req.url);
    const providedSecret = req.headers.get('x-upay-secret') || url.searchParams.get('secret');
    if (expectedSecret && providedSecret !== expectedSecret) {
      return new Response(JSON.stringify({ error: 'Unauthorized webhook' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 2. Parse JSON or form-urlencoded payload from UPay
    const contentType = req.headers.get('content-type') || '';
    let payload: Record<string, string>;
    if (contentType.includes('application/json')) {
      payload = await req.json();
    } else {
      const formData = await req.formData();
      payload = Object.fromEntries([...formData.entries()].map(([k, v]) => [k, String(v)]));
    }

    const txId = payload.transaction_id || payload.tx_id || payload.uid || crypto.randomUUID();
    const status = (payload.status || payload.response_code || 'approved').toLowerCase();
    const isApproved = ['approved', 'success', 'paid', '000', 'ok'].includes(status);
    const amount = Number(payload.amount || payload.sum || 0);
    const email = (payload.email || payload.customer_email || '').trim().toLowerCase();
    const phone = normalizePhone(payload.phone || payload.customer_phone);
    const productCode = (payload.product_code || payload.item_id || payload.page_id || '').trim();
    const orderRef = (payload.order_ref || payload.order_id || '').trim();
    const last4 = (payload.last4 || payload.card_suffix || '').slice(-4);
    const receiptUrl = payload.receipt_url || payload.invoice_url || null;

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // 3. Idempotency check
    const { data: existingTx } = await supabase
      .from('payments')
      .select('id')
      .eq('upay_tx_id', txId)
      .maybeSingle();

    if (existingTx) {
      return new Response(JSON.stringify({ ok: true, duplicate: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 4. Match member automatically by email (primary) or normalized phone
    let memberId: string | null = null;
    if (email) {
      const { data: m } = await supabase
        .from('members')
        .select('id')
        .ilike('email', email)
        .maybeSingle();
      if (m) memberId = m.id;
    }
    if (!memberId && phone) {
      const { data: m } = await supabase
        .from('members')
        .select('id')
        .eq('phone', phone)
        .maybeSingle();
      if (m) memberId = m.id;
    }

    // 5. Handle failed recurring charge
    if (!isApproved) {
      await supabase.from('payments').insert({
        upay_tx_id: txId,
        order_ref: orderRef || null,
        member_id: memberId,
        amount,
        last4,
        payer_email: email || null,
        payer_phone: phone || null,
        upay_product_code: productCode || null,
        status: 'failed',
        raw_payload: payload,
      });

      if (memberId) {
        await supabase
          .from('subscriptions')
          .update({ status: 'expired' })
          .eq('member_id', memberId)
          .eq('status', 'active');

        await supabase.from('admin_tasks').insert({
          type: 'renewal_failed',
          title: `חיוב חודשי נכשל ב-UPay (${email || phone})`,
          member_id: memberId,
          status: 'open',
        });
      }

      return new Response(JSON.stringify({ ok: true, status: 'failed_recorded' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 6. Match productCode to either a Subscription Plan or a Premium Event
    let matchedPlan: { id: string; type: string; punch_count: number | null; name: string } | null = null;
    let matchedClass: { id: string; title: string; grants_shishitrail_count: number; grants_shishitrail_valid_days: number | null } | null = null;

    if (productCode) {
      const { data: plan } = await supabase
        .from('plans')
        .select('id, type, punch_count, name')
        .eq('upay_product_code', productCode)
        .maybeSingle();
      matchedPlan = plan;

      if (!matchedPlan) {
        const { data: cls } = await supabase
          .from('classes')
          .select('id, title, grants_shishitrail_count, grants_shishitrail_valid_days')
          .or(`upay_product_code_regular.eq.${productCode},upay_product_code_member.eq.${productCode}`)
          .maybeSingle();
        matchedClass = cls;
      }
    }

    let subscriptionId: string | null = null;

    if (memberId && matchedPlan) {
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      const { data: sub } = await supabase
        .from('subscriptions')
        .insert({
          member_id: memberId,
          plan_id: matchedPlan.id,
          status: 'active',
          payment_verified: true,
          start_date: new Date().toISOString().slice(0, 10),
          paid_through: nextMonth.toISOString().slice(0, 10),
          next_charge_date: matchedPlan.type.startsWith('monthly') ? nextMonth.toISOString().slice(0, 10) : null,
          punches_remaining: matchedPlan.type === 'punch_card' ? matchedPlan.punch_count : null,
        })
        .select('id')
        .single();
      subscriptionId = sub?.id ?? null;
    }

    const { data: paymentRow } = await supabase
      .from('payments')
      .insert({
        upay_tx_id: txId,
        order_ref: orderRef || null,
        member_id: memberId,
        subscription_id: subscriptionId,
        class_id: matchedClass?.id ?? null,
        amount,
        last4,
        payer_email: email || null,
        payer_phone: phone || null,
        upay_product_code: productCode || null,
        receipt_url: receiptUrl,
        status: memberId && (matchedPlan || matchedClass) ? 'auto_verified' : 'unmatched',
        raw_payload: payload,
        matched_at: memberId && (matchedPlan || matchedClass) ? new Date().toISOString() : null,
      })
      .select('id')
      .single();

    // 7. If Premium Event purchased -> confirm booking + automatically grant flexible ShishiTrail gifts (e.g. 5)
    if (memberId && matchedClass) {
      await supabase.from('bookings').upsert({
        class_id: matchedClass.id,
        member_id: memberId,
        payment_id: paymentRow?.id ?? null,
        entry_type: 'single_paid',
        status: 'booked',
      });

      if (matchedClass.grants_shishitrail_count > 0) {
        const validUntil = matchedClass.grants_shishitrail_valid_days
          ? new Date(Date.now() + matchedClass.grants_shishitrail_valid_days * 86400000).toISOString()
          : null;

        await supabase.from('gift_entitlements').insert({
          member_id: memberId,
          source_type: 'premium_event',
          source_class_id: matchedClass.id,
          label: `${matchedClass.grants_shishitrail_count} מתנות שישיטרייל · ${matchedClass.title}`,
          total_count: matchedClass.grants_shishitrail_count,
          remaining_count: matchedClass.grants_shishitrail_count,
          valid_until: validUntil,
        });
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        auto_verified: Boolean(memberId && (matchedPlan || matchedClass)),
        payment_id: paymentRow?.id,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
