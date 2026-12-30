import type {
  AttendeeView,
  Booking,
  ClassSession,
  GiftEntitlement,
  HealthDeclaration,
  Member,
  MemberRole,
  Plan,
  SafeClassView,
  Subscription,
  WeTrailState,
} from '../types/wetrail';

export function getMemberActiveSubscription(
  state: WeTrailState,
  memberId: string
): { subscription?: Subscription; plan?: Plan } {
  const sub = state.subscriptions.find(
    (s) =>
      s.memberId === memberId &&
      (s.status === 'active' || s.status === 'cancellation_pending') &&
      s.paymentVerified
  );
  if (!sub) return {};
  const plan = state.plans.find((p) => p.id === sub.planId);
  return { subscription: sub, plan };
}

export function getMemberLatestSubscription(
  state: WeTrailState,
  memberId: string
): { subscription?: Subscription; plan?: Plan } {
  const subs = state.subscriptions.filter((s) => s.memberId === memberId);
  const active = subs.find(
    (s) => (s.status === 'active' || s.status === 'cancellation_pending') && s.paymentVerified
  );
  const sub = active ?? subs[subs.length - 1];
  if (!sub) return {};
  const plan = state.plans.find((p) => p.id === sub.planId);
  return { subscription: sub, plan };
}

export function getMemberShishiTrailGifts(state: WeTrailState, memberId: string): GiftEntitlement[] {
  const now = Date.now();
  return state.giftEntitlements.filter(
    (g) =>
      g.memberId === memberId &&
      g.sourceType === 'premium_event' &&
      g.remainingCount > 0 &&
      (!g.validUntil || new Date(g.validUntil).getTime() >= now)
  );
}

export function getMemberTrialGifts(state: WeTrailState, memberId: string): GiftEntitlement[] {
  const now = Date.now();
  return state.giftEntitlements.filter(
    (g) =>
      g.memberId === memberId &&
      g.sourceType === 'admin_trial_gift' &&
      g.remainingCount > 0 &&
      (!g.validUntil || new Date(g.validUntil).getTime() >= now)
  );
}

export function getMemberHealthDeclaration(
  state: WeTrailState,
  memberId: string
): HealthDeclaration | undefined {
  return state.healthDeclarations
    .filter((h) => h.memberId === memberId)
    .sort((a, b) => new Date(b.declaredAt).getTime() - new Date(a.declaredAt).getTime())[0];
}

export function isHealthDeclarationValid(state: WeTrailState, memberId: string): boolean {
  const hd = getMemberHealthDeclaration(state, memberId);
  if (!hd || !hd.confirmed) return false;
  return new Date(hd.validUntil).getTime() >= Date.now();
}

export function hasAnyVerifiedClubAccess(state: WeTrailState, member: Member): boolean {
  if (member.role === 'admin' || member.role === 'trainer') return true;
  const { subscription, plan } = getMemberActiveSubscription(state, member.id);
  if (subscription && plan) {
    if (
      (plan.type !== 'punch_card' && plan.type !== 'single') ||
      (subscription.punchesRemaining ?? 0) > 0
    )
      return true;
  }
  if (getMemberShishiTrailGifts(state, member.id).length > 0) return true;
  if (getMemberTrialGifts(state, member.id).length > 0) return true;
  if (
    state.bookings.some(
      (b) => b.memberId === member.id && (b.status === 'booked' || b.status === 'attended')
    )
  ) {
    return true;
  }
  return false;
}

/**
 * Mirrors Supabase RPC `get_classes_gated()`.
 * Strictly strips meetingPoint, wazeUrl & gpxFiles whenever the viewer is NOT entitled
 * or before locationVisibleAt.
 */
export function getSafeClassForViewer(
  state: WeTrailState,
  viewer: Member,
  cls: ClassSession
): SafeClassView {
  const activeBookings = state.bookings.filter(
    (b) => b.classId === cls.id && (b.status === 'booked' || b.status === 'attended')
  );
  const userBooking = state.bookings.find(
    (b) =>
      b.classId === cls.id &&
      b.memberId === viewer.id &&
      (b.status === 'booked' || b.status === 'attended' || b.status === 'pending_payment')
  );

  const isStaff = viewer.role === 'admin' || viewer.role === 'trainer';
  const { subscription, plan } = getMemberActiveSubscription(state, viewer.id);
  const hasActiveSub = Boolean(
    subscription &&
      plan &&
      ((plan.type !== 'punch_card' && plan.type !== 'single') ||
        (subscription.punchesRemaining ?? 0) > 0)
  );
  const shishiGifts = getMemberShishiTrailGifts(state, viewer.id);
  const trialGifts = getMemberTrialGifts(state, viewer.id);

  // Check if a past event date falls within any verified subscription validity period for this member!
  const eventStartMs = new Date(cls.startsAt).getTime();
  const isPastEvent = new Date(cls.endsAt).getTime() < Date.now();
  const coveredBySubscriptionPeriod = state.subscriptions.some((s) => {
    if (s.memberId !== viewer.id || !s.paymentVerified) return false;
    const subStart = new Date(s.startDate).getTime();
    const subEnd = s.paidThrough
      ? new Date(s.paidThrough).getTime()
      : s.endsAt
        ? new Date(s.endsAt).getTime()
        : s.status === 'active' || s.status === 'cancellation_pending'
          ? Date.now()
          : subStart;
    return eventStartMs >= subStart && eventStartMs <= subEnd + 86400000;
  });

  let isEntitled = false;
  let lockReason: string | undefined;

  if (isStaff) {
    isEntitled = true;
  } else if (userBooking && (userBooking.status === 'booked' || userBooking.status === 'attended')) {
    isEntitled = true;
  } else if (isPastEvent) {
    // Past event GPX rule: ONLY downloadable by members whose verified subscription period covered that event date!
    if (coveredBySubscriptionPeriod) {
      isEntitled = true;
    } else {
      isEntitled = false;
      lockReason =
        'הורדת קובץ GPX מאירוע עבר זמינה רק למנויים שהמנוי שלהם היה בתוקף בתאריך האירוע — ניתן לרכוש את הקובץ באתר WeTrail.';
    }
  } else if (cls.kind === 'premium_event' && cls.pricingMode === 'paid_for_all') {
    isEntitled = false;
    lockReason = 'מיקום האירוע, Waze וקובצי GPX נפתחים מיד לאחר תשלום ואישור UPay.';
  } else if (cls.kind === 'shishitrail') {
    if (hasActiveSub || shishiGifts.length > 0 || trialGifts.length > 0) {
      isEntitled = true;
    } else {
      isEntitled = false;
      lockReason =
        'נדרש מנוי פעיל מאושר ב-UPay או זכאות מתנות שישיטרייל (למשל מרכישת אירוע פרימיום) כדי לצפות במיקום, Waze ו-GPX.';
    }
  } else {
    if (hasActiveSub || trialGifts.length > 0) {
      isEntitled = true;
    } else {
      isEntitled = false;
      lockReason =
        'נדרש מנוי פעיל או כרטיסייה מאושרים ב-UPay כדי לצפות בנקודת המפגש, ניווט Waze ולהירשם לאימון.';
    }
  }

  const isLocationReleased =
    isStaff || !cls.locationVisibleAt || new Date(cls.locationVisibleAt).getTime() <= Date.now();

  const canSeeLogistics = isEntitled && isLocationReleased;

  const priceForMe =
    cls.kind === 'premium_event'
      ? cls.pricingMode === 'included_for_members' && hasActiveSub
        ? 0
        : hasActiveSub && cls.priceMember != null
          ? cls.priceMember
          : cls.priceRegular
      : undefined;

  const { meetingPoint, wazeUrl, gpxFiles, routeGroups, ...publicFields } = cls;

  // Mask AllTrails + GPX links/contents inside routeGroups when viewer is NOT entitled
  const safeRouteGroups = (routeGroups ?? []).map((rg) =>
    canSeeLogistics
      ? rg
      : {
          ...rg,
          allTrailsUrl: '',
          gpxUrl: '',
          gpxFileName: undefined,
          gpxContent: undefined,
        }
  );

  return {
    ...publicFields,
    bookedCount: activeBookings.length,
    isEntitled,
    isLocationReleased,
    lockReason,
    meetingPoint: canSeeLogistics ? meetingPoint : null,
    wazeUrl: canSeeLogistics ? wazeUrl : null,
    gpxFiles: canSeeLogistics ? gpxFiles : [],
    routeGroups: safeRouteGroups,
    userBooking,
    priceForMe,
  };
}

/**
 * Mirrors Supabase RPC `get_class_attendees(p_class_id)`.
 * CRITICAL RULE: If entryType === 'trial_gift', ONLY admin sees "ניסיון · מתנה".
 * Trainers see "ניסיון / חד-פעמי" without ever seeing that it was a free gift!
 */
export function getAttendeesForViewer(
  state: WeTrailState,
  viewerRole: MemberRole,
  classId: string
): AttendeeView[] {
  const bookings = state.bookings.filter(
    (b) =>
      b.classId === classId &&
      (b.status === 'booked' || b.status === 'attended' || b.status === 'no_show')
  );

  return bookings.map((b) => {
    const member = b.memberId ? state.members.find((m) => m.id === b.memberId) : undefined;
    const displayName = member?.name ?? b.guestName ?? 'אורח';
    const { subscription, plan } = member
      ? getMemberActiveSubscription(state, member.id)
      : {};
    const shishiTotal = member
      ? getMemberShishiTrailGifts(state, member.id).reduce((acc, g) => acc + g.remainingCount, 0)
      : 0;

    let badgeText = 'מנוי פעיל';
    let badgeTone: AttendeeView['badgeTone'] = 'ok';
    let subscriptionSummary = plan ? plan.name : 'ללא מנוי';

    if (b.entryType === 'trial_gift') {
      if (viewerRole === 'admin') {
        badgeText = 'ניסיון · מתנה';
        badgeTone = 'coral';
        subscriptionSummary = 'אימון ניסיון במתנה (גלוי למנהלת בלבד)';
      } else {
        badgeText = 'אימון ניסיון / חד-פעמי';
        badgeTone = 'info';
        subscriptionSummary = 'אימון ניסיון';
      }
    } else if (b.entryType === 'trial_paid' || b.entryType === 'single_paid') {
      badgeText = 'חד-פעמי / ניסיון';
      badgeTone = 'info';
      subscriptionSummary = 'תשלום חד-פעמי';
    } else if (b.entryType === 'shishitrail_gift') {
      badgeText = `מתנת שישיטרייל (${shishiTotal} נותרו)`;
      badgeTone = 'coral';
      subscriptionSummary = 'זכאות שישיטרייל מאירוע פרימיום';
    } else if (b.entryType === 'punch_card') {
      badgeText = `כרטיסייה · ${subscription?.punchesRemaining ?? 0} נותרו`;
      badgeTone = 'ok';
      subscriptionSummary = 'כרטיסייה';
    } else if (b.entryType === 'staff_as_member') {
      badgeText = 'מאמן כמתאמן';
      badgeTone = 'info';
      subscriptionSummary = 'הגיע כמתאמן (לא נספר בדוח עבודה)';
    } else if (b.entryType === 'walk_in') {
      badgeText = 'הגיע ללא הרשמה';
      badgeTone = 'warn';
      subscriptionSummary = plan ? `${plan.name} (הוסף במקום)` : 'אורח / הוסף במקום';
    } else if (!subscription) {
      badgeText = 'אין מנוי פעיל';
      badgeTone = 'warn';
    }

    const emergencyContact =
      member?.emergencyContactName && member?.emergencyContactPhone
        ? `${member.emergencyContactName} · ${member.emergencyContactPhone}`
        : undefined;

    return {
      bookingId: b.id,
      memberId: b.memberId,
      displayName,
      phone: member?.phone ?? b.guestPhone,
      status: b.status,
      isWalkIn: Boolean(b.isWalkIn),
      badgeText,
      badgeTone,
      subscriptionSummary,
      emergencyContact,
    };
  });
}

export function getCancelCutoffInfo(
  state: WeTrailState,
  cls: Pick<ClassSession, 'startsAt' | 'cancelCutoffHours' | 'cancelPolicyText'>
): { cutoffDate: Date; isLate: boolean; hours: number; policyText: string } {
  const hours = cls.cancelCutoffHours ?? state.settings.cancelCutoffHours;
  const start = new Date(cls.startsAt).getTime();
  const cutoffMs = start - hours * 3600 * 1000;
  const cutoffDate = new Date(cutoffMs);
  const isLate = Date.now() > cutoffMs;
  const policyText =
    cls.cancelPolicyText ||
    `ניתן לבטל ללא פגיעה במכסה עד ${hours} שעות לפני האימון (${cutoffDate.toLocaleDateString('he-IL', {
      day: '2-digit',
      month: '2-digit',
    })} ב-${cutoffDate.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}).`;
  return { cutoffDate, isLate, hours, policyText };
}
