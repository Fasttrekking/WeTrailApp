export type MemberRole = 'member' | 'trainer' | 'admin';
export type MemberStatus = 'active' | 'blocked';

export type PlanType = 'monthly_limited' | 'monthly_unlimited' | 'single' | 'punch_card';
export type SubscriptionStatus =
  | 'pending_payment'
  | 'active'
  | 'cancellation_pending'
  | 'cancelled'
  | 'expired';

export type ClassKind = 'regular' | 'shishitrail' | 'premium_event';
export type RegistrationMode = 'in_app' | 'external';
export type PricingMode = 'included_for_members' | 'paid_for_all';

export type EntryType =
  | 'subscription'
  | 'punch_card'
  | 'shishitrail_gift'
  | 'single_paid'
  | 'trial_paid'
  | 'trial_gift'
  | 'walk_in'
  | 'staff_as_member';

export type BookingStatus =
  | 'pending_payment'
  | 'booked'
  | 'cancelled_in_time'
  | 'cancelled_late'
  | 'cancelled_by_club'
  | 'attended'
  | 'no_show';

export type MemberGender = 'male' | 'female' | 'other';
export type ShirtSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface Member {
  id: string;
  email: string;
  phone: string;
  name: string;
  firstName?: string;
  lastName?: string;
  nationalId?: string;
  address?: string;
  city?: string;
  gender?: MemberGender;
  birthDate?: string;
  shirtSize?: ShirtSize;
  profileCompleted?: boolean;
  role: MemberRole;
  status: MemberStatus;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  joinedVia: 'app' | 'landing_page' | 'admin';
  createdAt: string;
}

export interface HealthQuestionItem {
  id: string;
  text: string;
}

export interface HealthDeclaration {
  id: string;
  memberId: string;
  answers: {
    medicalCondition?: boolean;
    regularMedication?: boolean;
    chestPainOrDizziness?: boolean;
    responses?: { questionId: string; questionText: string; answer: boolean }[];
    notes?: string;
  };
  textVersion: string;
  declaredAt: string;
  validUntil: string;
  hasFlags: boolean;
  confirmed: boolean;
}

export interface Plan {
  id: string;
  name: string;
  type: PlanType;
  price: number;
  classesPerMonth?: number;
  punchCount?: number;
  description: string;
  upayPaymentUrl: string;
  upayProductCode: string;
  active: boolean;
}

export interface Subscription {
  id: string;
  memberId: string;
  planId: string;
  status: SubscriptionStatus;
  paymentVerified: boolean;
  startDate: string;
  paidThrough?: string;
  nextChargeDate?: string;
  punchesRemaining?: number;
  monthlyUsedCount?: number;
  cancelRequestedAt?: string;
  endsAt?: string;
}

export interface GiftEntitlement {
  id: string;
  memberId: string;
  sourceType: 'premium_event' | 'admin_trial_gift';
  sourceClassId?: string;
  label: string;
  totalCount: number;
  remainingCount: number;
  validUntil?: string;
  createdAt: string;
}

export interface GpxFile {
  id: string;
  name: string;
  distanceKm?: number;
  content: string;
}

export interface RouteGroup {
  id: 'fasttrekking' | 'medium' | 'long';
  label: string;
  distanceKm: string;
  elevationGainM: string;
  allTrailsUrl: string;
  gpxUrl: string;
  gpxFileName?: string;
  gpxContent?: string;
}

export interface CustomEventTypeItem {
  slug: string;
  label: string;
  baseKind: ClassKind;
}

export const DEFAULT_EVENT_TYPES: CustomEventTypeItem[] = [
  { slug: 'regular', label: 'אימונים רגילים', baseKind: 'regular' },
  { slug: 'shishitrail', label: 'שישיטרייל', baseKind: 'shishitrail' },
  { slug: 'weekly_route', label: 'מסלול אחד בשבוע', baseKind: 'shishitrail' },
  { slug: 'other_events', label: 'אימונים ואירועים אחרים', baseKind: 'premium_event' },
];

export interface ClassSession {
  id: string;
  seriesId?: string;
  isRecurring?: boolean;
  recurringLabel?: string;
  kind: ClassKind;
  eventTypeSlug?: string;
  title: string;
  description: string;
  trainerId: string;
  trainerIds?: string[];
  trainerName: string;
  paceGroup?: string;
  startsAt: string; // ISO
  endsAt: string;   // ISO
  capacity: number;
  status: 'scheduled' | 'cancelled';

  // Media & gated logistics (NEVER sent to non-entitled members!)
  coverImageUrl?: string;
  meetingPoint: string;
  wazeUrl: string;
  gpxFiles: GpxFile[];
  routeGroups?: RouteGroup[];

  // Registration & UPay pricing
  registrationMode: RegistrationMode;
  landingUrl?: string;
  pricingMode: PricingMode;
  priceRegular?: number;
  priceMember?: number;
  upayUrlRegular?: string;
  upayUrlMember?: string;
  upayProductCodeRegular?: string;
  upayProductCodeMember?: string;

  // Flexible ShishiTrail gifts for Premium Event buyers (e.g. 5)
  grantsShishitrailCount: number;
  grantsShishitrailValidDays?: number;

  // Custom cancellation policy (e.g. multi-day event)
  cancelCutoffHours?: number;
  cancelPolicyText?: string;

  // One-touch publishing controls (Ilan & Etty)
  featured: boolean;
  publishToApp: boolean;
  publishToWebsite: boolean;
  locationVisibleAt?: string; // optional scheduled reveal
}

export interface Booking {
  id: string;
  classId: string;
  memberId?: string;
  guestName?: string;
  guestPhone?: string;
  subscriptionId?: string;
  giftEntitlementId?: string;
  paymentId?: string;
  entryType: EntryType;
  status: BookingStatus;
  isWalkIn?: boolean;
  bookedAt: string;
  cancelledAt?: string;
  checkedInAt?: string;
  checkedInBy?: string;
}

export interface PaymentRecord {
  id: string;
  upayTxId: string;
  orderRef?: string;
  memberId?: string;
  subscriptionId?: string;
  classId?: string;
  amount: number;
  last4?: string;
  payerName?: string;
  payerEmail: string;
  payerPhone?: string;
  upayProductCode: string;
  productLabel: string;
  receiptUrl?: string;
  status: 'auto_verified' | 'unmatched' | 'manually_matched' | 'failed';
  receivedAt: string;
  matchedAt?: string;
}

export interface AdminTask {
  id: string;
  type:
    | 'stop_recurring_charge'
    | 'renewal_failed'
    | 'health_flag_review'
    | 'new_health_declaration'
    | 'new_event_registration';
  title: string;
  subtitle?: string;
  memberId?: string;
  subscriptionId?: string;
  dueDate?: string;
  status: 'open' | 'done';
  createdAt: string;
  completedAt?: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  description: string;
  channel: 'email' | 'whatsapp';
  active: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  entity: string;
  entityId?: string;
  at: string;
}

export interface AppTexts {
  loginTitle: string;
  loginSubtitle: string;
  homeWelcomeBanner: string;
  infoShishitrailGuide: string;
  plansHeaderText: string;
  healthQuestions?: HealthQuestionItem[];
  healthConsentText?: string;
  adminAlertEmail?: string;
  googleSheetsWebhookUrl?: string;
  customEventTypes?: CustomEventTypeItem[];
}

export interface ClubSettings {
  clubName: string;
  clubTagline: string;
  clubAbout: string;
  cancelCutoffHours: number;
  showAttendeeNames: boolean;
  websiteUrl: string;
  whatsappGroupInvite?: string;
  texts: AppTexts;
}

export interface WeTrailState {
  members: Member[];
  healthDeclarations: HealthDeclaration[];
  plans: Plan[];
  subscriptions: Subscription[];
  giftEntitlements: GiftEntitlement[];
  classes: ClassSession[];
  bookings: Booking[];
  payments: PaymentRecord[];
  adminTasks: AdminTask[];
  automations: AutomationRule[];
  auditLog: AuditLogEntry[];
  settings: ClubSettings;
}

export interface SafeClassView
  extends Omit<ClassSession, 'meetingPoint' | 'wazeUrl' | 'gpxFiles' | 'routeGroups'> {
  bookedCount: number;
  isEntitled: boolean;
  isLocationReleased: boolean;
  lockReason?: string;
  meetingPoint: string | null;
  wazeUrl: string | null;
  gpxFiles: GpxFile[];
  routeGroups: RouteGroup[];
  userBooking?: Booking;
  priceForMe?: number;
}

export interface AttendeeView {
  bookingId: string;
  memberId?: string;
  displayName: string;
  phone?: string;
  status: BookingStatus;
  isWalkIn: boolean;
  badgeText: string;
  badgeTone: 'ok' | 'warn' | 'info' | 'coral';
  subscriptionSummary: string;
  emergencyContact?: string;
}
