import { supabase, supabaseInitError } from './supabaseClient';
import type {
  AdminTask,
  AuditLogEntry,
  AutomationRule,
  Booking,
  ClassSession,
  ClubSettings,
  EntryType,
  GiftEntitlement,
  HealthDeclaration,
  Member,
  PaymentRecord,
  Plan,
  Subscription,
  WeTrailState,
} from '../types/wetrail';
import { createInitialSeedState } from './seedData';

function assertClient() {
  if (!supabase) {
    throw new Error(
      supabaseInitError ||
        'החיבור ל-Supabase אינו מוגדר ב-Vercel (בדקי את VITE_SUPABASE_URL ו-VITE_SUPABASE_ANON_KEY ובצעי Redeploy).'
    );
  }
  return supabase;
}

export async function checkSupabaseMemberExists(
  email: string,
  phone: string
): Promise<boolean | null> {
  try {
    const client = assertClient();
    const { data, error } = await client.rpc('check_member_exists', {
      p_email: email.trim().toLowerCase(),
      p_phone: phone.trim(),
    });
    if (error) {
      // If migration 005 hasn't been run yet, return null to gracefully proceed
      console.warn('check_member_exists RPC unavailable:', error.message);
      return null;
    }
    return Boolean(data);
  } catch {
    return null;
  }
}

export async function sendSupabaseEmailOtp(email: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const client = assertClient();
    const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
    const { error } = await client.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: redirectTo,
      },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function ensureSupabaseMemberProfile(params: {
  userId: string;
  email: string;
  phone?: string;
  name?: string;
}): Promise<void> {
  const client = assertClient();
  const { data: existing } = await client
    .from('members')
    .select('id, phone, name')
    .eq('id', params.userId)
    .maybeSingle();

  if (existing) {
    // If earlier login left a pending phone or email-derived name, fill them in automatically!
    const updates: Record<string, string> = {};
    if (params.phone?.trim() && (!existing.phone || existing.phone.startsWith('pending-'))) {
      updates.phone = params.phone.trim();
    }
    if (params.name?.trim() && (!existing.name || existing.name === params.email.split('@')[0])) {
      updates.name = params.name.trim();
    }
    if (Object.keys(updates).length > 0) {
      await client.from('members').update(updates).eq('id', params.userId);
    }
    return;
  }

  if (!existing) {
    const cleanEmail = params.email.trim().toLowerCase();
    const { error } = await client.from('members').insert({
      id: params.userId,
      email: cleanEmail,
      phone: params.phone?.trim() || `pending-${params.userId.slice(0, 8)}`,
      name: params.name?.trim() || cleanEmail.split('@')[0],
      role: 'member',
      status: 'active',
      joined_via: 'app',
    });
    // Fallback if phone uniqueness collided (never append random suffixes onto a real phone!)
    if (error) {
      await client.from('members').upsert(
        {
          id: params.userId,
          email: cleanEmail,
          phone: `pending-${params.userId.slice(0, 8)}`,
          name: params.name?.trim() || cleanEmail.split('@')[0],
          role: 'member',
          status: 'active',
          joined_via: 'app',
        },
        { onConflict: 'id' }
      );
    }
  }
}

export async function verifySupabaseEmailOtp(params: {
  email: string;
  token: string;
  phone: string;
  name?: string;
}): Promise<{ ok: boolean; userId?: string; error?: string }> {
  try {
    const client = assertClient();
    const email = params.email.trim().toLowerCase();
    const { data, error } = await client.auth.verifyOtp({
      email,
      token: params.token.trim(),
      type: 'email',
    });
    if (error || !data.user) {
      return { ok: false, error: error?.message || 'קוד אימות שגוי או פג תוקף' };
    }

    await ensureSupabaseMemberProfile({
      userId: data.user.id,
      email,
      phone: params.phone,
      name: params.name,
    });

    return { ok: true, userId: data.user.id };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function signOutSupabase(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getCurrentSupabaseUserId(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user?.id ?? null;
}

export async function fetchLiveState(userId: string, fallbackEmail?: string): Promise<WeTrailState> {
  const client = assertClient();
  const fallback = createInitialSeedState();

  const [
    membersRes,
    plansRes,
    subsRes,
    giftsRes,
    healthRes,
    bookingsRes,
    paymentsRes,
    tasksRes,
    autRes,
    auditRes,
    settingsRes,
  ] = await Promise.all([
    client.from('members').select('*'),
    client.from('plans').select('*').order('price', { ascending: false }),
    client.from('subscriptions').select('*'),
    client.from('gift_entitlements').select('*'),
    client.from('health_declarations').select('*'),
    client.from('bookings').select('*'),
    client.from('payments').select('*').order('received_at', { ascending: false }),
    client.from('admin_tasks').select('*').order('created_at', { ascending: false }),
    client.from('automations').select('*'),
    client.from('audit_log').select('*').order('at', { ascending: false }).limit(50),
    client.from('settings').select('*').eq('id', 1).maybeSingle(),
  ]);

  const members: Member[] = (membersRes.data ?? []).map((r: any) => ({
    id: r.id,
    email: r.email,
    phone: r.phone,
    name: r.name,
    firstName: r.first_name ?? undefined,
    lastName: r.last_name ?? undefined,
    nationalId: r.national_id ?? undefined,
    address: r.address ?? undefined,
    city: r.city ?? undefined,
    gender: r.gender ?? undefined,
    birthDate: r.birth_date ?? undefined,
    shirtSize: r.shirt_size ?? undefined,
    profileCompleted: Boolean(r.profile_completed),
    role: r.role,
    status: r.status === 'blocked' ? 'blocked' : 'active',
    emergencyContactName: r.emergency_contact_name ?? undefined,
    emergencyContactPhone: r.emergency_contact_phone ?? undefined,
    joinedVia: r.joined_via ?? 'app',
    createdAt: r.created_at,
  }));

  let me = members.find((m) => m.id === userId);
  if (!me && fallbackEmail) {
    me = {
      id: userId,
      email: fallbackEmail,
      phone: '',
      name: fallbackEmail.split('@')[0],
      role: 'member',
      status: 'active',
      joinedVia: 'app',
      createdAt: new Date().toISOString(),
    };
    members.push(me);
  }
  const isStaff = me?.role === 'admin' || me?.role === 'trainer';

  // Staff read full classes table; members MUST go through RLS-gated RPC get_classes_gated()
  const classesRaw = isStaff
    ? (await client.from('classes').select('*').order('starts_at', { ascending: true })).data ?? []
    : (await client.rpc('get_classes_gated')).data ?? [];

  const classes: ClassSession[] = classesRaw.map((c: any) => {
    // Support both legacy array gpx_files and enriched metadata wrapper { files, routeGroups, trainerIds }
    const rawGpx = c.gpx_files;
    const isMeta = rawGpx && !Array.isArray(rawGpx) && typeof rawGpx === 'object';
    const gpxFiles = Array.isArray(rawGpx) ? rawGpx : Array.isArray(rawGpx?.files) ? rawGpx.files : [];
    const routeGroups = isMeta && Array.isArray(rawGpx.routeGroups) ? rawGpx.routeGroups : undefined;
    const trainerIds =
      isMeta && Array.isArray(rawGpx.trainerIds)
        ? rawGpx.trainerIds
        : c.trainer_id
          ? [c.trainer_id]
          : [];

    const isMetaObj = Boolean(rawGpx && !Array.isArray(rawGpx) && typeof rawGpx === 'object');
    const isRecurringFlag = isMetaObj ? Boolean(rawGpx.isRecurring) : Boolean(c.series_id);
    const seriesKey =
      (isMetaObj && typeof rawGpx.seriesKey === 'string' ? rawGpx.seriesKey : undefined) ||
      c.series_id ||
      undefined;
    const eventTypeSlug =
      (isMetaObj && typeof rawGpx.eventTypeSlug === 'string' ? rawGpx.eventTypeSlug : undefined) ||
      (c.kind === 'premium_event' ? 'other_events' : c.kind);

    return {
      id: c.id,
      seriesId: seriesKey,
      isRecurring: isRecurringFlag,
      recurringLabel: isRecurringFlag ? 'אימון שבועי קבוע' : undefined,
      kind: c.kind,
      eventTypeSlug,
      title: c.title,
      description: c.description ?? '',
      trainerId: c.trainer_id ?? '',
      trainerIds,
      trainerName: c.trainer_name ?? 'מאמן WeTrail',
      paceGroup: c.pace_group ?? undefined,
      startsAt: c.starts_at,
      endsAt: c.ends_at,
      capacity: c.capacity,
      status: c.status,
      coverImageUrl: c.cover_image_url ?? undefined,
      meetingPoint: c.meeting_point ?? '',
      wazeUrl: c.waze_url ?? '',
      gpxFiles,
      routeGroups,
      registrationMode: c.registration_mode ?? 'in_app',
      landingUrl: c.landing_url ?? undefined,
      pricingMode: c.pricing_mode ?? 'included_for_members',
      priceRegular: c.price_regular != null ? Number(c.price_regular) : undefined,
      priceMember: c.price_member != null ? Number(c.price_member) : undefined,
      upayUrlRegular: c.upay_url_regular ?? undefined,
      upayUrlMember: c.upay_url_member ?? undefined,
      upayProductCodeRegular: c.upay_product_code_regular ?? undefined,
      upayProductCodeMember: c.upay_product_code_member ?? undefined,
      grantsShishitrailCount: c.grants_shishitrail_count ?? 0,
      grantsShishitrailValidDays: c.grants_shishitrail_valid_days ?? undefined,
      cancelCutoffHours: c.cancel_cutoff_hours ?? undefined,
      cancelPolicyText: c.cancel_policy_text ?? undefined,
      featured: Boolean(c.featured),
      publishToApp: c.publish_to_app ?? true,
      publishToWebsite: Boolean(c.publish_to_website),
      locationVisibleAt: c.location_visible_at ?? undefined,
    };
  });

  const plans: Plan[] = (plansRes.data ?? []).map((p: any) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    price: Number(p.price),
    classesPerMonth: p.classes_per_month ?? undefined,
    punchCount: p.punch_count ?? undefined,
    description: p.description ?? '',
    upayPaymentUrl: p.upay_payment_url ?? '',
    upayProductCode: p.upay_product_code ?? '',
    active: Boolean(p.active),
  }));

  const subscriptions: Subscription[] = (subsRes.data ?? []).map((s: any) => ({
    id: s.id,
    memberId: s.member_id,
    planId: s.plan_id,
    status: s.status,
    paymentVerified: Boolean(s.payment_verified),
    startDate: s.start_date,
    paidThrough: s.paid_through ?? undefined,
    nextChargeDate: s.next_charge_date ?? undefined,
    punchesRemaining: s.punches_remaining ?? undefined,
    cancelRequestedAt: s.cancel_requested_at ?? undefined,
    endsAt: s.ends_at ?? undefined,
  }));

  const giftEntitlements: GiftEntitlement[] = (giftsRes.data ?? []).map((g: any) => ({
    id: g.id,
    memberId: g.member_id,
    sourceType: g.source_type,
    sourceClassId: g.source_class_id ?? undefined,
    label: g.label,
    totalCount: g.total_count,
    remainingCount: g.remaining_count,
    validUntil: g.valid_until ?? undefined,
    createdAt: g.created_at,
  }));

  const healthDeclarations: HealthDeclaration[] = (healthRes.data ?? []).map((h: any) => ({
    id: h.id,
    memberId: h.member_id,
    answers: h.answers,
    textVersion: h.text_version,
    declaredAt: h.declared_at,
    validUntil: h.valid_until,
    hasFlags: Boolean(h.has_flags),
    confirmed: Boolean(h.confirmed),
  }));

  const bookings: Booking[] = (bookingsRes.data ?? []).map((b: any) => ({
    id: b.id,
    classId: b.class_id,
    memberId: b.member_id ?? undefined,
    guestName: b.guest_name ?? undefined,
    guestPhone: b.guest_phone ?? undefined,
    subscriptionId: b.subscription_id ?? undefined,
    giftEntitlementId: b.gift_entitlement_id ?? undefined,
    paymentId: b.payment_id ?? undefined,
    entryType: b.entry_type,
    status: b.status,
    isWalkIn: Boolean(b.is_walk_in),
    bookedAt: b.booked_at,
    cancelledAt: b.cancelled_at ?? undefined,
    checkedInAt: b.checked_in_at ?? undefined,
    checkedInBy: b.checked_in_by ?? undefined,
  }));

  const payments: PaymentRecord[] = (paymentsRes.data ?? []).map((p: any) => {
    const raw = p.raw_payload && typeof p.raw_payload === 'object' ? p.raw_payload : {};
    const payerName =
      raw.cardownername || raw.customername || raw.customer_name || raw.fullname || undefined;
    const prodDesc = raw.productdescription || raw.description || '';
    const code = p.upay_product_code ?? '';
    return {
      id: p.id,
      upayTxId: p.upay_tx_id ?? p.id,
      orderRef: p.order_ref ?? undefined,
      memberId: p.member_id ?? undefined,
      subscriptionId: p.subscription_id ?? undefined,
      classId: p.class_id ?? undefined,
      amount: Number(p.amount),
      last4: p.last4 ?? undefined,
      payerName: payerName ? String(payerName).trim() : undefined,
      payerEmail: p.payer_email ?? '',
      payerPhone: p.payer_phone ?? undefined,
      upayProductCode: code,
      productLabel: prodDesc
        ? code && code !== prodDesc
          ? `${prodDesc} (${code})`
          : String(prodDesc)
        : code || 'תשלום UPay',
      receiptUrl: p.receipt_url ?? undefined,
      status: p.status,
      receivedAt: p.received_at,
      matchedAt: p.matched_at ?? undefined,
    };
  });

  const adminTasks: AdminTask[] = (tasksRes.data ?? []).map((t: any) => ({
    id: t.id,
    type: t.type,
    title: t.title,
    memberId: t.member_id ?? undefined,
    subscriptionId: t.subscription_id ?? undefined,
    dueDate: t.due_date ?? undefined,
    status: t.status,
    createdAt: t.created_at,
    completedAt: t.completed_at ?? undefined,
  }));

  const automations: AutomationRule[] = (autRes.data ?? []).map((a: any) => ({
    id: a.id,
    name: a.name,
    trigger: a.trigger,
    description: a.template,
    channel: a.channel,
    active: Boolean(a.active),
  }));

  const auditLog: AuditLogEntry[] = (auditRes.data ?? []).map((l: any) => ({
    id: l.id,
    actorId: l.actor_id ?? '',
    actorName: members.find((m) => m.id === l.actor_id)?.name ?? 'מערכת',
    action: l.action,
    entity: l.entity,
    entityId: l.entity_id ?? undefined,
    at: l.at,
  }));

  const s = settingsRes.data;
  const savedTexts = s?.texts && typeof s.texts === 'object' ? s.texts : {};
  const settings: ClubSettings = {
    clubName: s?.club_name ?? fallback.settings.clubName,
    clubTagline: fallback.settings.clubTagline,
    clubAbout: s?.club_about ?? fallback.settings.clubAbout,
    cancelCutoffHours: s?.cancel_cutoff_hours ?? 12,
    showAttendeeNames: Boolean(s?.show_attendee_names),
    websiteUrl: s?.website_url ?? fallback.settings.websiteUrl,
    texts: {
      ...fallback.settings.texts,
      ...savedTexts,
    },
  };

  return {
    members,
    healthDeclarations,
    plans,
    subscriptions,
    giftEntitlements,
    classes,
    bookings,
    payments,
    adminTasks,
    automations,
    auditLog,
    settings,
  };
}

export async function persistHealthDeclarationLive(
  memberId: string,
  answers: HealthDeclaration['answers'],
  hasFlags: boolean,
  meta?: {
    memberName?: string;
    memberEmail?: string;
    memberPhone?: string;
    adminAlertEmail?: string;
  }
): Promise<void> {
  const client = assertClient();
  await client.from('health_declarations').insert({
    member_id: memberId,
    answers,
    has_flags: hasFlags,
    confirmed: true,
  });

  // Best-effort email notification to admin via Vercel Serverless API (/api/notify-admin)
  const targetEmail = meta?.adminAlertEmail || 'wetrail.club@gmail.com';
  fetch('/api/notify-admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event: 'health_declaration',
      toEmail: targetEmail,
      memberId,
      memberName: meta?.memberName,
      memberEmail: meta?.memberEmail,
      memberPhone: meta?.memberPhone,
      hasFlags,
      answers,
    }),
  }).catch(() => undefined);
}

export async function sendTestAdminAlertEmail(
  toEmail: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/notify-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'test_alert',
        toEmail: toEmail.trim() || 'wetrail.club@gmail.com',
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || 'שליחת מייל הבדיקה נכשלה' };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'שגיאת תקשורת בשרת' };
  }
}

export async function syncEventRegistrationWebhook(payload: {
  eventName: string;
  eventDate?: string;
  source?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  phone?: string;
  email?: string;
  nationalId?: string;
  address?: string;
  city?: string;
  gender?: string;
  birthDate?: string;
  shirtSize?: string;
  entryType?: string;
  notes?: string;
  googleSheetsWebhookUrl?: string;
  toEmail?: string;
  isTest?: boolean;
}): Promise<{
  ok: boolean;
  sheetsOk?: boolean;
  emailOk?: boolean;
  emailError?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/event-registration', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || 'שגיאה בשליחת רישום ל-Webhook' };
    }
    return {
      ok: true,
      sheetsOk: Boolean(data.sheets?.ok),
      emailOk: Boolean(data.email?.ok),
      emailError: !data.email?.ok ? data.email?.error || data.email?.reason : undefined,
      error: !data.sheets?.ok && data.sheets?.error ? data.sheets.error : undefined,
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'שגיאת תקשורת' };
  }
}

export async function persistBookingLive(booking: {
  classId: string;
  memberId: string;
  subscriptionId?: string;
  giftEntitlementId?: string;
  entryType: EntryType;
  isWalkIn?: boolean;
  checkedInBy?: string;
}): Promise<void> {
  const client = assertClient();
  await client.from('bookings').insert({
    class_id: booking.classId,
    member_id: booking.memberId,
    subscription_id: booking.subscriptionId ?? null,
    gift_entitlement_id: booking.giftEntitlementId ?? null,
    entry_type: booking.entryType,
    status: booking.isWalkIn ? 'attended' : 'booked',
    is_walk_in: Boolean(booking.isWalkIn),
    checked_in_at: booking.isWalkIn ? new Date().toISOString() : null,
    checked_in_by: booking.checkedInBy ?? null,
  });
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const [header, b64] = dataUrl.split(',');
    if (!b64) return null;
    const mimeMatch = header.match(/data:([^;]+)/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

export async function persistSaveClassLive(
  cls: ClassSession
): Promise<{ id: string; coverImageUrl?: string }> {
  const client = assertClient();

  let coverUrl = cls.coverImageUrl ?? null;
  // If user uploaded a local image (DataURL), upload cleanly to Supabase Storage 'event-covers'
  if (coverUrl && coverUrl.startsWith('data:image/')) {
    try {
      const blob = dataUrlToBlob(coverUrl);
      if (blob) {
        const ext = (blob.type.split('/')[1] || 'jpeg').replace('jpeg', 'jpg');
        const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const path = `covers/${uniqueSuffix}.${ext}`;
        const { error } = await client.storage
          .from('event-covers')
          .upload(path, blob, { upsert: false, contentType: blob.type });
        if (!error) {
          const { data } = client.storage.from('event-covers').getPublicUrl(path);
          if (data?.publicUrl) coverUrl = data.publicUrl;
        }
      }
    } catch {
      // Fallback: keep compressed DataURL directly in cover_image_url so image ALWAYS displays!
    }
  } else if (coverUrl && /^http:\/\/(www\.)?wetrail\.co\.il/i.test(coverUrl)) {
    coverUrl = coverUrl.replace(/^http:\/\//i, 'https://');
  }

  const row = {
    kind: cls.kind,
    title: cls.title,
    description: cls.description,
    trainer_id: cls.trainerId || null,
    trainer_name: cls.trainerName,
    starts_at: cls.startsAt,
    ends_at: cls.endsAt,
    capacity: cls.capacity,
    status: cls.status,
    cover_image_url: coverUrl,
    meeting_point: cls.meetingPoint,
    waze_url: cls.wazeUrl,
    // Store routeGroups + trainerIds + recurring + custom eventTypeSlug inside gpx_files JSONB (zero SQL migration needed!)
    gpx_files: {
      files: cls.gpxFiles,
      routeGroups: cls.routeGroups ?? [],
      trainerIds: cls.trainerIds ?? (cls.trainerId ? [cls.trainerId] : []),
      isRecurring: Boolean(cls.isRecurring),
      seriesKey: cls.seriesId ?? null,
      eventTypeSlug: cls.eventTypeSlug ?? (cls.kind === 'premium_event' ? 'other_events' : cls.kind),
    },
    registration_mode: cls.registrationMode,
    landing_url: cls.landingUrl ?? null,
    pricing_mode: cls.pricingMode,
    price_regular: cls.priceRegular ?? null,
    price_member: cls.priceMember ?? null,
    upay_url_regular: cls.upayUrlRegular ?? null,
    upay_url_member: cls.upayUrlMember ?? null,
    upay_product_code_regular: cls.upayProductCodeRegular ?? null,
    upay_product_code_member: cls.upayProductCodeMember ?? null,
    grants_shishitrail_count: cls.grantsShishitrailCount,
    grants_shishitrail_valid_days: cls.grantsShishitrailValidDays ?? null,
    cancel_cutoff_hours: cls.cancelCutoffHours ?? null,
    cancel_policy_text: cls.cancelPolicyText ?? null,
    featured: cls.featured,
    publish_to_app: cls.publishToApp,
    publish_to_website: cls.publishToWebsite,
    location_visible_at: cls.locationVisibleAt ?? null,
  };

  // UUID check: if existing UUID, update; else insert and return the generated UUID!
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cls.id);
  if (isUuid) {
    await client.from('classes').update(row).eq('id', cls.id);
    return { id: cls.id, coverImageUrl: coverUrl ?? undefined };
  }
  const { data } = await client.from('classes').insert(row).select('id').single();
  return { id: data?.id || cls.id, coverImageUrl: coverUrl ?? undefined };
}
