import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  AppTexts,
  Booking,
  ClassSession,
  EntryType,
  HealthDeclaration,
  Member,
  MemberGender,
  MemberRole,
  Plan,
  ShirtSize,
  WeTrailState,
} from '../types/wetrail';
import { createInitialSeedState } from '../services/seedData';
import {
  getCancelCutoffInfo,
  getMemberActiveSubscription,
  getMemberShishiTrailGifts,
  getMemberTrialGifts,
  isHealthDeclarationValid,
} from '../services/wetrailEngine';
import { getEndOfCurrentCalendarMonth, normalizePhone } from '../utils/formatters';
import { API_MODE, supabase } from '../services/supabaseClient';
import {
  checkSupabaseMemberExists,
  ensureSupabaseMemberProfile,
  fetchLiveState,
  getCurrentSupabaseUserId,
  persistBookingLive,
  persistHealthDeclarationLive,
  persistSaveClassLive,
  sendSupabaseEmailOtp,
  signOutSupabase,
  syncEventRegistrationWebhook,
  verifySupabaseEmailOtp,
} from '../services/supabaseAdapter';

const PENDING_PROFILE_KEY = 'wetrail_pending_profile';

const STORAGE_KEY = 'wetrail_app_state_v2_1';
const SESSION_KEY = 'wetrail_session_v2';

interface SessionInfo {
  memberId: string;
  authenticatedAt: string;
  expiresAt: string;
}

interface PendingOtp {
  email: string;
  phone: string;
  name?: string;
  code: string;
  isNewUser: boolean;
}

interface WeTrailContextValue {
  state: WeTrailState;
  currentUser: Member | null;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toast: string | null;
  showToast: (msg: string) => void;

  // Auth (Email OTP + Phone)
  pendingOtp: PendingOtp | null;
  isLiveSyncing: boolean;
  checkMemberExists: (email: string, phone: string) => Promise<boolean | null>;
  requestEmailOtp: (
    email: string,
    phone: string,
    name?: string
  ) => Promise<{ ok: boolean; error?: string; demoCode?: string }>;
  verifyEmailOtp: (code: string) => Promise<{ ok: boolean; error?: string }>;
  cancelPendingOtp: () => void;
  logout: () => void;
  switchDemoUser: (memberId: string) => void;
  resetDemoData: () => void;

  // Member actions
  completeMemberRegistration: (profile: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    nationalId: string;
    address: string;
    city: string;
    gender: MemberGender;
    birthDate: string;
    shirtSize: ShirtSize;
  }) => Promise<{ ok: boolean; error?: string }>;
  submitHealthDeclaration: (answers: HealthDeclaration['answers']) => void;
  bookClass: (classId: string) => { ok: boolean; message: string };
  cancelBooking: (bookingId: string) => { ok: boolean; message: string };
  requestSubscriptionCancel: (subscriptionId: string) => void;

  // Real-time UPay Webhook simulator (models exact Supabase upay-webhook behavior)
  simulateUpayWebhook: (params: {
    memberId: string;
    productCode: string;
    amount: number;
    productLabel: string;
    planId?: string;
    classId?: string;
    last4?: string;
  }) => void;

  // Staff / Admin actions
  saveClass: (cls: Omit<ClassSession, 'id'> & { id?: string }) => ClassSession;
  duplicateClass: (classId: string) => ClassSession | null;
  cancelClassByClub: (classId: string) => void;
  deleteClasses: (classIds: string[]) => void;
  toggleAttendance: (bookingId: string, attended: boolean) => void;
  addWalkInAttendee: (params: {
    classId: string;
    memberId?: string;
    guestName?: string;
    guestPhone?: string;
    entryType: EntryType;
  }) => { ok: boolean; message: string };
  updateMemberAdmin: (
    memberId: string,
    patch: Partial<Pick<Member, 'name' | 'email' | 'phone' | 'role' | 'status' | 'emergencyContactName' | 'emergencyContactPhone'>>
  ) => void;
  grantMemberGift: (params: {
    memberId: string;
    sourceType: 'premium_event' | 'admin_trial_gift';
    label: string;
    count: number;
    validDays?: number;
  }) => void;
  logHealthDeclarationView: (targetMemberId: string) => void;
  completeAdminTask: (taskId: string) => void;
  toggleAutomation: (automationId: string) => void;
  updateSettings: (
    patch: Omit<Partial<WeTrailState['settings']>, 'texts'> & { texts?: Partial<AppTexts> }
  ) => void;
  updatePlanUpayMapping: (planId: string, upayPaymentUrl: string, upayProductCode: string) => void;
  savePlan: (plan: Omit<Plan, 'id'> & { id?: string }) => Promise<void>;
  deletePlan: (planId: string) => Promise<void>;
  manualMatchPayment: (paymentId: string, memberId: string) => void;
}

const WeTrailContext = createContext<WeTrailContextValue | null>(null);

function loadInitialState(): WeTrailState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as WeTrailState;
  } catch {
    // ignore storage errors
  }
  return createInitialSeedState();
}

function loadInitialSession(state: WeTrailState): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const s = JSON.parse(raw) as SessionInfo;
      if (new Date(s.expiresAt).getTime() > Date.now() && state.members.some((m) => m.id === s.memberId)) {
        return s.memberId;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export const WeTrailProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<WeTrailState>(loadInitialState);
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    API_MODE === 'supabase' ? null : loadInitialSession(loadInitialState())
  );
  const [pendingOtp, setPendingOtp] = useState<PendingOtp | null>(null);
  const [isLiveSyncing, setIsLiveSyncing] = useState<boolean>(API_MODE === 'supabase');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [toast, setToast] = useState<string | null>(null);

  // Load public settings/texts even before login (for custom Login screen copy)
  useEffect(() => {
    if (API_MODE !== 'supabase' || !supabase) return;
    const timer = window.setTimeout(() => {
      if (!supabase) return;
      void supabase
        .from('settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle()
        .then(({ data }) => {
          if (!data) return;
          setState((prev) => ({
            ...prev,
            settings: {
              ...prev.settings,
              clubName: data.club_name ?? prev.settings.clubName,
              clubAbout: data.club_about ?? prev.settings.clubAbout,
              websiteUrl: data.website_url ?? prev.settings.websiteUrl,
              cancelCutoffHours: data.cancel_cutoff_hours ?? prev.settings.cancelCutoffHours,
              showAttendeeNames:
                data.show_attendee_names !== undefined
                  ? Boolean(data.show_attendee_names)
                  : prev.settings.showAttendeeNames,
              texts:
                data.texts && typeof data.texts === 'object'
                  ? { ...prev.settings.texts, ...(data.texts as any) }
                  : prev.settings.texts,
            },
          }));
        });
    }, 50);
    return () => window.clearTimeout(timer);
  }, []);

  // Sync with real Supabase Auth & Database when VITE_API_MODE=supabase
  useEffect(() => {
    if (API_MODE !== 'supabase' || !supabase) return;
    let active = true;
    let inFlight = false;

    // Safety fallback: never let loading splash hang forever on slow mobile networks
    const safetyTimer = window.setTimeout(() => {
      if (active) setIsLiveSyncing(false);
    }, 7000);

    const refresh = async (uid: string | null, email?: string) => {
      if (!active) return;
      if (!uid) {
        setCurrentUserId(null);
        setIsLiveSyncing(false);
        return;
      }
      if (inFlight) return;
      inFlight = true;
      setIsLiveSyncing(true);
      try {
        // If user just returned via Supabase Magic Link, auto-create their member profile with stored phone/name
        if (email) {
          let pending: { phone?: string; name?: string } = {};
          try {
            const raw = localStorage.getItem(PENDING_PROFILE_KEY);
            if (raw) pending = JSON.parse(raw);
          } catch {
            // ignore
          }
          await ensureSupabaseMemberProfile({
            userId: uid,
            email,
            phone: pending.phone,
            name: pending.name,
          });
          localStorage.removeItem(PENDING_PROFILE_KEY);
        }
        const live = await fetchLiveState(uid, email);
        if (!active) return;
        setState(live);
        setCurrentUserId(uid);
        setPendingOtp(null);
      } catch (err) {
        console.error('Supabase sync error:', err);
      } finally {
        inFlight = false;
        if (active) setIsLiveSyncing(false);
      }
    };

    // CRITICAL: Defer DB calls outside onAuthStateChange via setTimeout(0)
    // to prevent @supabase/supabase-js v2 Navigator Lock deadlock!
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null;
      const email = session?.user?.email ?? undefined;
      window.setTimeout(() => {
        void refresh(uid, email);
      }, 0);
    });

    supabase.auth
      .getSession()
      .then(({ data }) => {
        const uid = data.session?.user?.id ?? null;
        const email = data.session?.user?.email ?? undefined;
        window.setTimeout(() => {
          void refresh(uid, email);
        }, 0);
      })
      .catch(() => {
        if (active) setIsLiveSyncing(false);
      });

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (API_MODE === 'supabase') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3600);
  };

  const currentUser = currentUserId
    ? state.members.find((m) => m.id === currentUserId) ?? null
    : null;

  const persistSession = (memberId: string) => {
    setCurrentUserId(memberId);
    const now = new Date();
    const exp = new Date(now.getTime() + 30 * 86400000); // 30-day persistent login + live entitlement checks
    const info: SessionInfo = {
      memberId,
      authenticatedAt: now.toISOString(),
      expiresAt: exp.toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(info));
  };

  const checkMemberExists = async (emailRaw: string, phoneRaw: string): Promise<boolean | null> => {
    const email = emailRaw.trim().toLowerCase();
    if (API_MODE === 'supabase') {
      return await checkSupabaseMemberExists(email, phoneRaw.trim());
    }
    return state.members.some((m) => m.email.toLowerCase() === email);
  };

  const requestEmailOtp = async (emailRaw: string, phoneRaw: string, nameRaw?: string) => {
    const email = emailRaw.trim().toLowerCase();
    const phone = normalizePhone(phoneRaw);
    if (!email || !email.includes('@')) {
      return { ok: false, error: 'נא להזין כתובת מייל תקינה' };
    }
    if (!phone || phone.length < 9) {
      return { ok: false, error: 'חובה להזין מספר טלפון נייד תקין לזיהוי במערכת' };
    }

    if (API_MODE === 'supabase') {
      try {
        localStorage.setItem(
          PENDING_PROFILE_KEY,
          JSON.stringify({ phone: phoneRaw.trim(), name: nameRaw?.trim() })
        );
      } catch {
        // ignore
      }
      const sent = await sendSupabaseEmailOtp(email);
      if (!sent.ok) return { ok: false, error: sent.error || 'שגיאה בשליחת קישור/קוד למייל' };
      setPendingOtp({
        email,
        phone: phoneRaw.trim(),
        name: nameRaw?.trim(),
        code: '',
        isNewUser: false,
      });
      showToast(`נשלח מייל אימות אל ${email} — לחצי על הקישור במייל או הזיני קוד`);
      return { ok: true };
    }

    const existing = state.members.find(
      (m) => m.email.toLowerCase() === email || normalizePhone(m.phone) === phone
    );
    const code = '482710';
    setPendingOtp({
      email,
      phone: phoneRaw.trim(),
      name: nameRaw?.trim() || existing?.name,
      code,
      isNewUser: !existing,
    });
    showToast(`נשלח קוד אימות למייל ${email} (קוד דמו: ${code})`);
    return { ok: true, demoCode: code };
  };

  const verifyEmailOtp = async (inputCode: string) => {
    if (!pendingOtp) return { ok: false, error: 'לא נשלח קוד אימות' };
    const cleanCode = inputCode.replace(/\s/g, '');

    if (API_MODE === 'supabase') {
      const res = await verifySupabaseEmailOtp({
        email: pendingOtp.email,
        token: cleanCode,
        phone: pendingOtp.phone,
        name: pendingOtp.name,
      });
      if (!res.ok || !res.userId) {
        return { ok: false, error: res.error || 'קוד אימות שגוי' };
      }
      const live = await fetchLiveState(res.userId, pendingOtp.email);
      setState(live);
      setCurrentUserId(res.userId);
      setPendingOtp(null);
      showToast('האימות הושלם בהצלחה! נבדק סטטוס המנוי שלך.');
      return { ok: true };
    }

    if (cleanCode !== pendingOtp.code) {
      return { ok: false, error: 'קוד האימות שגוי (בדמו הקוד הוא 482710)' };
    }

    const normalized = normalizePhone(pendingOtp.phone);
    const existing = state.members.find(
      (m) =>
        m.email.toLowerCase() === pendingOtp.email ||
        normalizePhone(m.phone) === normalized
    );

    if (existing) {
      persistSession(existing.id);
      setPendingOtp(null);
      showToast(`ברוך/ה הבא/ה, ${existing.name}! נבדק סטטוס המנוי שלך.`);
      return { ok: true };
    }

    const newMember: Member = {
      id: `m-${Date.now()}`,
      email: pendingOtp.email,
      phone: pendingOtp.phone,
      name: pendingOtp.name || pendingOtp.email.split('@')[0],
      role: 'member',
      status: 'active',
      joinedVia: 'app',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({ ...prev, members: [...prev.members, newMember] }));
    persistSession(newMember.id);
    setPendingOtp(null);
    showToast('האימות הושלם! נותר למלא הצהרת בריאות ולבחור מסלול.');
    return { ok: true };
  };

  const cancelPendingOtp = () => setPendingOtp(null);

  const logout = () => {
    if (API_MODE === 'supabase') {
      void signOutSupabase();
    }
    setCurrentUserId(null);
    setPendingOtp(null);
    localStorage.removeItem(SESSION_KEY);
    showToast('התנתקת מהמערכת');
  };

  const switchDemoUser = (memberId: string) => {
    if (memberId === '__logout__') {
      logout();
      return;
    }
    const found = state.members.find((m) => m.id === memberId);
    if (found) {
      persistSession(found.id);
      setPendingOtp(null);
      showToast(`עברת לתצוגת: ${found.name}`);
    }
  };

  const resetDemoData = () => {
    const fresh = createInitialSeedState();
    setState(fresh);
    persistSession('m-noa');
    showToast('נתוני הדמו אופסו מחדש');
  };

  const completeMemberRegistration: WeTrailContextValue['completeMemberRegistration'] = async (
    profile
  ) => {
    if (!currentUser) return { ok: false, error: 'נדרשת התחברות' };
    const fullName = `${profile.firstName} ${profile.lastName}`.trim();

    if (API_MODE === 'supabase' && supabase) {
      const { error } = await supabase
        .from('members')
        .update({
          name: fullName,
          first_name: profile.firstName,
          last_name: profile.lastName,
          phone: profile.phone,
          national_id: profile.nationalId,
          address: profile.address,
          city: profile.city,
          gender: profile.gender,
          birth_date: profile.birthDate,
          shirt_size: profile.shirtSize,
          profile_completed: true,
        })
        .eq('id', currentUser.id);

      if (error) {
        console.error('Supabase completeMemberRegistration error:', error);
        if (error.message.includes('first_name') || error.message.includes('profile_completed')) {
          return {
            ok: false,
            error:
              'חסרות עמודות רישום במסד הנתונים (Supabase). יש להריץ פעם אחת את 004_member_profile_fields.sql.',
          };
        }
        if (error.message.includes('members_phone_key')) {
          return {
            ok: false,
            error: 'מספר הטלפון שהוזן כבר משויך למתאמן אחר במערכת.',
          };
        }
        return { ok: false, error: `שגיאה בשמירת הפרטים: ${error.message}` };
      }
    }

    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === currentUser.id
          ? {
              ...m,
              name: fullName,
              firstName: profile.firstName,
              lastName: profile.lastName,
              phone: profile.phone,
              nationalId: profile.nationalId,
              address: profile.address,
              city: profile.city,
              gender: profile.gender,
              birthDate: profile.birthDate,
              shirtSize: profile.shirtSize,
              profileCompleted: true,
            }
          : m
      ),
    }));
    showToast('פרטי הרישום אומתו ונשמרו! עוברים להצהרת הבריאות.');
    return { ok: true };
  };

  const submitHealthDeclaration = (answers: HealthDeclaration['answers']) => {
    if (!currentUser) return;
    const hasFlags = Boolean(
      answers.responses?.some((r) => r.answer) ||
        answers.medicalCondition ||
        answers.regularMedication ||
        answers.chestPainOrDizziness
    );
    const now = new Date();
    const validUntil = new Date(now.getTime() + 365 * 86400000);
    const hd: HealthDeclaration = {
      id: `hd-${Date.now()}`,
      memberId: currentUser.id,
      answers,
      textVersion: 'v1.1',
      declaredAt: now.toISOString(),
      validUntil: validUntil.toISOString(),
      hasFlags,
      confirmed: true,
    };

    const flaggedQuestions = (answers.responses ?? [])
      .filter((r) => r.answer)
      .map((r) => r.questionText);

    const newTask = {
      id: `task-${Date.now()}`,
      type: hasFlags ? ('health_flag_review' as const) : ('new_health_declaration' as const),
      title: hasFlags
        ? `⚠️ דגל בהצהרת בריאות – ${currentUser.name}`
        : `הצהרת בריאות חדשה – ${currentUser.name}`,
      subtitle: hasFlags
        ? answers.notes ||
          (flaggedQuestions.length > 0
            ? `סימן "כן" ב: ${flaggedQuestions.join(' · ')}`
            : 'המתאמן סימן "כן" באחת משאלות הבריאות. לעדכן מאמן לפי הצורך.')
        : 'המתאמן מילא הצהרת בריאות תקינה (ללא דגלים רפואיים) — תקפה לשנה.',
      memberId: currentUser.id,
      status: 'open' as const,
      createdAt: now.toISOString(),
    };

    setState((prev) => ({
      ...prev,
      healthDeclarations: [hd, ...prev.healthDeclarations],
      adminTasks: [newTask, ...prev.adminTasks],
    }));
    if (API_MODE === 'supabase') {
      void persistHealthDeclarationLive(currentUser.id, answers, hasFlags, {
        memberName: currentUser.name,
        memberEmail: currentUser.email,
        memberPhone: currentUser.phone,
        adminAlertEmail: state.settings.texts?.adminAlertEmail || 'wetrail.club@gmail.com',
      });
    }
    showToast('הצהרת הבריאות נשמרה בהצלחה לשנה הקרובה!');
  };

  const bookClass = (classId: string) => {
    if (!currentUser) return { ok: false, message: 'נדרשת התחברות' };
    const cls = state.classes.find((c) => c.id === classId);
    if (!cls || cls.status !== 'scheduled') {
      return { ok: false, message: 'האימון אינו זמין להרשמה' };
    }

    if (cls.trainerId === currentUser.id || cls.trainerIds?.includes(currentUser.id)) {
      return {
        ok: false,
        message: 'את/ה המאמן/ת המוביל/ה של אימון זה (כבר נספר עבורך בדוח עבודה)',
      };
    }

    if (currentUser.role === 'member' && !isHealthDeclarationValid(state, currentUser.id)) {
      return { ok: false, message: 'יש למלא או לחדש הצהרת בריאות בתוקף לפני הרשמה' };
    }

    const already = state.bookings.find(
      (b) => b.classId === classId && b.memberId === currentUser.id && b.status === 'booked'
    );
    if (already) return { ok: false, message: 'כבר נרשמת לאימון הזה' };

    const activeCount = state.bookings.filter(
      (b) => b.classId === classId && (b.status === 'booked' || b.status === 'attended')
    ).length;
    if (activeCount >= cls.capacity) {
      return { ok: false, message: 'האימון מלא (אין רשימת המתנה בגרסה זו)' };
    }

    // Determine entitlement (Hard Gate!)
    const { subscription, plan } = getMemberActiveSubscription(state, currentUser.id);
    const shishiGifts = getMemberShishiTrailGifts(state, currentUser.id);
    const trialGifts = getMemberTrialGifts(state, currentUser.id);

    let entryType: EntryType | null = null;
    let subscriptionId: string | undefined;
    let giftEntitlementId: string | undefined;

    if (cls.kind === 'premium_event' && cls.pricingMode === 'paid_for_all') {
      return { ok: false, message: 'אירוע פרימיום דורש תשלום ואישור UPay לפני ההרשמה' };
    }

    if (currentUser.role !== 'member') {
      entryType = 'staff_as_member';
    } else if (cls.kind === 'shishitrail' && shishiGifts.length > 0 && !subscription) {
      entryType = 'shishitrail_gift';
      giftEntitlementId = shishiGifts[0].id;
    } else if (subscription && plan) {
      if (plan.type === 'monthly_limited') {
        const used = subscription.monthlyUsedCount ?? 0;
        if (used >= (plan.classesPerMonth ?? 4)) {
          if (cls.kind === 'shishitrail' && shishiGifts.length > 0) {
            entryType = 'shishitrail_gift';
            giftEntitlementId = shishiGifts[0].id;
          } else {
            return { ok: false, message: 'ניצלת את כל מכסת האימונים החודשית במנוי המינימום' };
          }
        } else {
          entryType = 'subscription';
          subscriptionId = subscription.id;
        }
      } else if (plan.type === 'punch_card') {
        if ((subscription.punchesRemaining ?? 0) <= 0) {
          return { ok: false, message: 'לא נותרו ניקובים בכרטיסייה' };
        }
        entryType = 'punch_card';
        subscriptionId = subscription.id;
      } else {
        entryType = 'subscription';
        subscriptionId = subscription.id;
      }
    } else if (cls.kind === 'shishitrail' && shishiGifts.length > 0) {
      entryType = 'shishitrail_gift';
      giftEntitlementId = shishiGifts[0].id;
    } else if (trialGifts.length > 0) {
      entryType = 'trial_gift';
      giftEntitlementId = trialGifts[0].id;
    } else if (currentUser.role !== 'member') {
      entryType = 'staff_as_member';
    } else {
      return { ok: false, message: 'אין מנוי או מתנת שישיטרייל מאושרים ב-UPay' };
    }

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      classId,
      memberId: currentUser.id,
      subscriptionId,
      giftEntitlementId,
      entryType,
      status: 'booked',
      bookedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      bookings: [...prev.bookings, newBooking],
      subscriptions: prev.subscriptions.map((s) => {
        if (s.id !== subscriptionId) return s;
        const p = prev.plans.find((pl) => pl.id === s.planId);
        if (p?.type === 'punch_card') {
          return { ...s, punchesRemaining: Math.max(0, (s.punchesRemaining ?? 0) - 1) };
        }
        if (p?.type === 'monthly_limited') {
          return { ...s, monthlyUsedCount: (s.monthlyUsedCount ?? 0) + 1 };
        }
        return s;
      }),
      giftEntitlements: prev.giftEntitlements.map((g) =>
        g.id === giftEntitlementId ? { ...g, remainingCount: Math.max(0, g.remainingCount - 1) } : g
      ),
    }));

    if (API_MODE === 'supabase') {
      void persistBookingLive({
        classId,
        memberId: currentUser.id,
        subscriptionId,
        giftEntitlementId,
        entryType,
      });
    }

    // Forward EVERY event/class registration to Google Sheets Webhook (creates/appends tab by event name) + Admin Email Push!
    const entryTypeLabels: Record<EntryType, string> = {
      subscription: 'מנוי חודשי',
      punch_card: 'כרטיסייה',
      shishitrail_gift: 'מתנת שישיטרייל',
      single_paid: 'תשלום בודד',
      trial_paid: 'ניסיון בתשלום',
      trial_gift: 'ניסיון במתנה',
      walk_in: 'הגעה במקום',
      staff_as_member: 'צוות כמתאמן',
    };
    const nameParts = currentUser.name.trim().split(/\s+/);
    void syncEventRegistrationWebhook({
      eventName: cls.title,
      eventDate: new Date(cls.startsAt).toLocaleString('he-IL'),
      source: 'אפליקציית WeTrailApp',
      firstName: currentUser.firstName || nameParts[0] || currentUser.name,
      lastName: currentUser.lastName || (nameParts.length > 1 ? nameParts.slice(1).join(' ') : ''),
      fullName: currentUser.name,
      phone: currentUser.phone,
      email: currentUser.email,
      nationalId: currentUser.nationalId,
      address: currentUser.address,
      city: currentUser.city,
      gender: currentUser.gender,
      birthDate: currentUser.birthDate,
      shirtSize: currentUser.shirtSize,
      entryType: entryTypeLabels[entryType] || entryType,
      googleSheetsWebhookUrl: state.settings.texts?.googleSheetsWebhookUrl,
      toEmail: state.settings.texts?.adminAlertEmail || 'wetrail.club@gmail.com',
    });

    const msg =
      entryType === 'staff_as_member'
        ? 'נרשמת לאימון כמתאמן/ת! (השתתפות זו לא תיספר בדוח העבודה של המאמן).'
        : entryType === 'shishitrail_gift'
          ? 'נרשמת לשישיטרייל! נוצלה מתנה אחת מתוך יתרת המתנות שלך.'
          : 'ההרשמה אושרה! נתראה בשביל 🏃‍♂️';
    showToast(msg);
    return { ok: true, message: msg };
  };

  const cancelBooking = (bookingId: string) => {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, message: 'הרשמה לא נמצאה' };
    const cls = state.classes.find((c) => c.id === booking.classId);
    if (!cls) return { ok: false, message: 'אימון לא נמצא' };

    const { isLate } = getCancelCutoffInfo(state, cls);
    const nextStatus = isLate ? 'cancelled_late' : 'cancelled_in_time';

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, status: nextStatus, cancelledAt: new Date().toISOString() }
          : b
      ),
      subscriptions: !isLate
        ? prev.subscriptions.map((s) => {
            if (s.id !== booking.subscriptionId) return s;
            const p = prev.plans.find((pl) => pl.id === s.planId);
            if (p?.type === 'punch_card') {
              return { ...s, punchesRemaining: (s.punchesRemaining ?? 0) + 1 };
            }
            if (p?.type === 'monthly_limited') {
              return { ...s, monthlyUsedCount: Math.max(0, (s.monthlyUsedCount ?? 1) - 1) };
            }
            return s;
          })
        : prev.subscriptions,
      giftEntitlements: !isLate
        ? prev.giftEntitlements.map((g) =>
            g.id === booking.giftEntitlementId
              ? { ...g, remainingCount: Math.min(g.totalCount, g.remainingCount + 1) }
              : g
          )
        : prev.giftEntitlements,
    }));

    if (API_MODE === 'supabase' && supabase) {
      void supabase
        .from('bookings')
        .update({ status: nextStatus, cancelled_at: new Date().toISOString() })
        .eq('id', bookingId);
    }

    const msg = isLate
      ? 'ההרשמה בוטלה באיחור (פחות מהמועד הקובע — הניקוב/מכסה לא הוחזרו, מנוי הכול כלול ללא שינוי).'
      : 'ההרשמה בוטלה בזמן והמכסה/מתנה הוחזרו לחשבונך.';
    showToast(msg);
    return { ok: true, message: msg };
  };

  const requestSubscriptionCancel = (subscriptionId: string) => {
    const sub = state.subscriptions.find((s) => s.id === subscriptionId);
    if (!sub) return;
    const member = state.members.find((m) => m.id === sub.memberId);
    const endsAt = getEndOfCurrentCalendarMonth();

    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === subscriptionId
          ? {
              ...s,
              status: 'cancellation_pending',
              cancelRequestedAt: new Date().toISOString(),
              endsAt,
            }
          : s
      ),
      adminTasks: [
        {
          id: `task-${Date.now()}`,
          type: 'stop_recurring_charge',
          title: `עצירת חיוב חוזר ב-UPay – ${member?.name ?? 'מתאמן'}`,
          subtitle: `המנוי פעיל עד ${endsAt} (סוף החודש הקלנדרי). יש לעצור את הוראת הקבע ב-UPay לפני תאריך החיוב הבא.`,
          memberId: sub.memberId,
          subscriptionId,
          dueDate: endsAt,
          status: 'open',
          createdAt: new Date().toISOString(),
        },
        ...prev.adminTasks,
      ],
    }));
    showToast(`בקשת הביטול נקלטה. המנוי שלך פעיל עד ${endsAt}.`);
  };

  const simulateUpayWebhook: WeTrailContextValue['simulateUpayWebhook'] = ({
    memberId,
    productCode,
    amount,
    productLabel,
    planId,
    classId,
    last4 = '4821',
  }) => {
    const member = state.members.find((m) => m.id === memberId);
    if (!member) return;

    const now = new Date();
    const txId = `UP-${Math.floor(1000000 + Math.random() * 9000000)}`;
    const nextMonth = new Date(now);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    let newSubId: string | undefined;
    const plan = planId ? state.plans.find((p) => p.id === planId) : undefined;
    const cls = classId ? state.classes.find((c) => c.id === classId) : undefined;

    const paymentId = `pay-${Date.now()}`;

    setState((prev) => {
      let subscriptions = [...prev.subscriptions];
      let bookings = [...prev.bookings];
      let giftEntitlements = [...prev.giftEntitlements];

      if (plan) {
        newSubId = `sub-${Date.now()}`;
        // Expire older expired/pending subs for this member
        subscriptions = subscriptions.map((s) =>
          s.memberId === memberId && s.status === 'pending_payment'
            ? { ...s, status: 'cancelled' as const }
            : s
        );
        subscriptions.push({
          id: newSubId,
          memberId,
          planId: plan.id,
          status: 'active',
          paymentVerified: true,
          startDate: now.toISOString().slice(0, 10),
          paidThrough: nextMonth.toISOString().slice(0, 10),
          nextChargeDate: plan.type.startsWith('monthly')
            ? nextMonth.toISOString().slice(0, 10)
            : undefined,
          punchesRemaining: plan.type === 'punch_card' ? plan.punchCount : undefined,
          monthlyUsedCount: plan.type === 'monthly_limited' ? 0 : undefined,
        });
      }

      if (cls) {
        const alreadyBooked = bookings.some(
          (b) => b.classId === cls.id && b.memberId === memberId && b.status === 'booked'
        );
        if (!alreadyBooked) {
          bookings.push({
            id: `bk-${Date.now()}`,
            classId: cls.id,
            memberId,
            paymentId,
            entryType: 'single_paid',
            status: 'booked',
            bookedAt: now.toISOString(),
          });
        }

        if (cls.grantsShishitrailCount > 0) {
          const validUntil = cls.grantsShishitrailValidDays
            ? new Date(now.getTime() + cls.grantsShishitrailValidDays * 86400000).toISOString()
            : undefined;
          giftEntitlements.push({
            id: `gift-${Date.now()}`,
            memberId,
            sourceType: 'premium_event',
            sourceClassId: cls.id,
            label: `${cls.grantsShishitrailCount} מתנות שישיטרייל · ${cls.title}`,
            totalCount: cls.grantsShishitrailCount,
            remainingCount: cls.grantsShishitrailCount,
            validUntil,
            createdAt: now.toISOString(),
          });
        }
      }

      return {
        ...prev,
        subscriptions,
        bookings,
        giftEntitlements,
        payments: [
          {
            id: paymentId,
            upayTxId: txId,
            memberId,
            subscriptionId: newSubId,
            classId: cls?.id,
            amount,
            last4,
            payerEmail: member.email,
            payerPhone: member.phone,
            upayProductCode: productCode,
            productLabel,
            receiptUrl: `https://app.upay.co.il/receipt/${txId}`,
            status: 'auto_verified',
            receivedAt: now.toISOString(),
            matchedAt: now.toISOString(),
          },
          ...prev.payments,
        ],
      };
    });

    const bonusText =
      cls && cls.grantsShishitrailCount > 0
        ? ` ונוספו ${cls.grantsShishitrailCount} מתנות שישיטרייל לחשבונך!`
        : ' וכל המיקומים, Waze וה-GPX נפתחו עבורך!';
    showToast(`אישור תשלום התקבל מ-UPay (${txId})${bonusText}`);
  };

  const saveClass: WeTrailContextValue['saveClass'] = (input) => {
    const id = input.id || `cls-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const saved: ClassSession = { ...input, id };
    setState((prev) => {
      const exists = prev.classes.some((c) => c.id === id);
      return {
        ...prev,
        classes: exists
          ? prev.classes.map((c) => (c.id === id ? saved : c))
          : [saved, ...prev.classes],
      };
    });
    if (API_MODE === 'supabase') {
      void persistSaveClassLive(saved)
        .then((persisted) => {
          if (persisted.id !== id || persisted.coverImageUrl !== saved.coverImageUrl) {
            setState((prev) => ({
              ...prev,
              classes: prev.classes.map((c) =>
                c.id === id
                  ? {
                      ...c,
                      id: persisted.id,
                      coverImageUrl: persisted.coverImageUrl ?? c.coverImageUrl,
                    }
                  : c
              ),
            }));
          }
        })
        .catch(() => undefined);
    }
    const channels = [
      saved.publishToApp ? 'אפליקציה' : null,
      saved.publishToWebsite ? 'אתר WeTrail' : null,
    ].filter(Boolean);
    showToast(`האירוע "${saved.title}" נשמר ופורסם (${channels.join(' + ') || 'טיוטה'})!`);
    return saved;
  };

  const duplicateClass = (classId: string) => {
    const src = state.classes.find((c) => c.id === classId);
    if (!src) return null;
    const start = new Date(src.startsAt);
    const end = new Date(src.endsAt);
    start.setDate(start.getDate() + 7);
    end.setDate(end.getDate() + 7);
    const clone: ClassSession = {
      ...src,
      id: `cls-${Date.now()}`,
      title: `${src.title} (עותק)`,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      status: 'scheduled',
      gpxFiles: src.gpxFiles.map((g) => ({ ...g, id: `gpx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` })),
    };
    setState((prev) => ({ ...prev, classes: [clone, ...prev.classes] }));
    showToast(`שוכפל אירוע קודם! כעת אפשר לעדכן מלל, תמונה, Waze ו-GPX ולפרסם.`);
    return clone;
  };

  const cancelClassByClub = (classId: string) => {
    const affected = state.bookings.filter((b) => b.classId === classId && b.status === 'booked');
    setState((prev) => {
      const subRefunds = new Map<string, number>();
      const giftRefunds = new Map<string, number>();
      for (const b of affected) {
        if (b.subscriptionId) subRefunds.set(b.subscriptionId, (subRefunds.get(b.subscriptionId) ?? 0) + 1);
        if (b.giftEntitlementId) giftRefunds.set(b.giftEntitlementId, (giftRefunds.get(b.giftEntitlementId) ?? 0) + 1);
      }

      return {
        ...prev,
        classes: prev.classes.map((c) => (c.id === classId ? { ...c, status: 'cancelled' } : c)),
        bookings: prev.bookings.map((b) =>
          b.classId === classId && b.status === 'booked'
            ? { ...b, status: 'cancelled_by_club', cancelledAt: new Date().toISOString() }
            : b
        ),
        subscriptions: prev.subscriptions.map((s) => {
          const delta = subRefunds.get(s.id) ?? 0;
          if (!delta) return s;
          const p = prev.plans.find((pl) => pl.id === s.planId);
          if (p?.type === 'punch_card') return { ...s, punchesRemaining: (s.punchesRemaining ?? 0) + delta };
          if (p?.type === 'monthly_limited') return { ...s, monthlyUsedCount: Math.max(0, (s.monthlyUsedCount ?? 0) - delta) };
          return s;
        }),
        giftEntitlements: prev.giftEntitlements.map((g) => {
          const delta = giftRefunds.get(g.id) ?? 0;
          return delta ? { ...g, remainingCount: Math.min(g.totalCount, g.remainingCount + delta) } : g;
        }),
      };
    });
    if (API_MODE === 'supabase' && supabase) {
      void supabase.from('classes').update({ status: 'cancelled' }).eq('id', classId);
      void supabase
        .from('bookings')
        .update({ status: 'cancelled_by_club', cancelled_at: new Date().toISOString() })
        .eq('class_id', classId)
        .eq('status', 'booked');
    }
    showToast(`האימון בוטל. ${affected.length} נרשמים זוכו במכסה/מתנה ונשלחה להם הודעה.`);
  };

  const deleteClasses = (classIds: string[]) => {
    if (!classIds.length) return;
    const idSet = new Set(classIds);
    setState((prev) => ({
      ...prev,
      classes: prev.classes.filter((c) => !idSet.has(c.id)),
      bookings: prev.bookings.filter((b) => !idSet.has(b.classId)),
    }));
    if (API_MODE === 'supabase' && supabase) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const uuids = classIds.filter((id) => uuidRegex.test(id));
      if (uuids.length > 0) {
        void supabase.from('classes').delete().in('id', uuids);
      }
    }
    showToast(
      classIds.length === 1
        ? 'האימון נמחק לצמיתות מהתצוגה וממסד הנתונים.'
        : `נמחקו לצמיתות ${classIds.length} אימונים מהתצוגה וממסד הנתונים.`
    );
  };

  const toggleAttendance = (bookingId: string, attended: boolean) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: attended ? 'attended' : 'booked',
              checkedInAt: attended ? new Date().toISOString() : undefined,
              checkedInBy: attended ? currentUser.id : undefined,
            }
          : b
      ),
    }));
    if (API_MODE === 'supabase' && supabase) {
      void supabase
        .from('bookings')
        .update({
          status: attended ? 'attended' : 'booked',
          checked_in_at: attended ? new Date().toISOString() : null,
          checked_in_by: attended ? currentUser.id : null,
        })
        .eq('id', bookingId);
    }
  };

  const addWalkInAttendee: WeTrailContextValue['addWalkInAttendee'] = ({
    classId,
    memberId,
    guestName,
    guestPhone,
    entryType,
  }) => {
    if (!currentUser) return { ok: false, message: 'לא מחובר' };
    if (!memberId) {
      return {
        ok: false,
        message: '⛔ לא ניתן להוסיף אורח ידנית ללא הצהרת בריאות חתומה. יש לשלוח לו קישור למילוי הצהרה.',
      };
    }

    const targetMember = state.members.find((m) => m.id === memberId);
    if (!targetMember) {
      return { ok: false, message: 'מתאמן לא נמצא במערכת' };
    }

    // Hard safety & insurance gate: every member MUST have a valid signed Health Declaration!
    if (targetMember.role === 'member' && !isHealthDeclarationValid(state, targetMember.id)) {
      return {
        ok: false,
        message: `⛔ ל-${targetMember.name} אין הצהרת בריאות בתוקף! לא ניתן לצרף לאימון לפני חידוש ההצהרה.`,
      };
    }

    // Enforce rule: only admin can tag trial_gift
    const safeEntryType: EntryType =
      entryType === 'trial_gift' && currentUser.role !== 'admin'
        ? 'trial_paid'
        : targetMember.role !== 'member'
          ? 'staff_as_member'
          : entryType;

    const newBooking: Booking = {
      id: `bk-walkin-${Date.now()}`,
      classId,
      memberId,
      guestName: undefined,
      guestPhone: undefined,
      entryType: safeEntryType,
      status: 'attended',
      isWalkIn: true,
      bookedAt: new Date().toISOString(),
      checkedInAt: new Date().toISOString(),
      checkedInBy: currentUser.id,
    };

    setState((prev) => ({ ...prev, bookings: [...prev.bookings, newBooking] }));
    if (API_MODE === 'supabase') {
      void persistBookingLive({
        classId,
        memberId,
        entryType: safeEntryType,
        isWalkIn: true,
        checkedInBy: currentUser.id,
      });
    }

    showToast(`${targetMember.name} נוסף/ה לרשימת הנוכחים (הצהרת בריאות אומתה ✓)`);
    return { ok: true, message: 'נוסף בהצלחה' };
  };

  const updateMemberAdmin: WeTrailContextValue['updateMemberAdmin'] = (memberId, patch) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          actorId: currentUser.id,
          actorName: currentUser.name,
          action: `עדכון כרטיס מתאמן (${Object.keys(patch).join(', ')})`,
          entity: 'members',
          entityId: memberId,
          at: new Date().toISOString(),
        },
        ...prev.auditLog,
      ],
    }));
    if (API_MODE === 'supabase' && supabase) {
      void supabase
        .from('members')
        .update({
          ...(patch.name !== undefined ? { name: patch.name } : {}),
          ...(patch.email !== undefined ? { email: patch.email } : {}),
          ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
          ...(patch.role !== undefined ? { role: patch.role } : {}),
          ...(patch.status !== undefined ? { status: patch.status } : {}),
          ...(patch.emergencyContactName !== undefined
            ? { emergency_contact_name: patch.emergencyContactName }
            : {}),
          ...(patch.emergencyContactPhone !== undefined
            ? { emergency_contact_phone: patch.emergencyContactPhone }
            : {}),
          updated_at: new Date().toISOString(),
        })
        .eq('id', memberId);
      void supabase.from('audit_log').insert({
        actor_id: currentUser.id,
        action: `עדכון כרטיס (${Object.keys(patch).join(', ')})`,
        entity: 'members',
        entity_id: memberId,
      });
    }
    showToast('פרטי המתאמן עודכנו ונשמרו ביומן');
  };

  const grantMemberGift: WeTrailContextValue['grantMemberGift'] = ({
    memberId,
    sourceType,
    label,
    count,
    validDays = 90,
  }) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    const now = new Date();
    const validUntil = new Date(now.getTime() + validDays * 86400000).toISOString();
    setState((prev) => ({
      ...prev,
      giftEntitlements: [
        {
          id: `gift-${Date.now()}`,
          memberId,
          sourceType,
          label,
          totalCount: count,
          remainingCount: count,
          validUntil,
          createdAt: now.toISOString(),
        },
        ...prev.giftEntitlements,
      ],
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          actorId: currentUser.id,
          actorName: currentUser.name,
          action: `הענקת ${count} מתנות (${label})`,
          entity: 'gift_entitlements',
          entityId: memberId,
          at: now.toISOString(),
        },
        ...prev.auditLog,
      ],
    }));
    if (API_MODE === 'supabase' && supabase) {
      void supabase.from('gift_entitlements').insert({
        member_id: memberId,
        source_type: sourceType,
        label,
        total_count: count,
        remaining_count: count,
        valid_until: validUntil,
      });
    }
    showToast(`הוענקו ${count} מתנות בהצלחה!`);
  };

  const logHealthDeclarationView = (targetMemberId: string) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    setState((prev) => ({
      ...prev,
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          actorId: currentUser.id,
          actorName: currentUser.name,
          action: 'צפייה בהצהרת בריאות',
          entity: 'health_declarations',
          entityId: targetMemberId,
          at: new Date().toISOString(),
        },
        ...prev.auditLog,
      ],
    }));
  };

  const completeAdminTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      adminTasks: prev.adminTasks.map((t) =>
        t.id === taskId ? { ...t, status: 'done', completedAt: new Date().toISOString() } : t
      ),
    }));
    if (API_MODE === 'supabase' && supabase) {
      void supabase
        .from('admin_tasks')
        .update({ status: 'done', completed_at: new Date().toISOString() })
        .eq('id', taskId);
    }
    showToast('המשימה סומנה כבוצעה');
  };

  const toggleAutomation = (automationId: string) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.map((a) =>
        a.id === automationId ? { ...a, active: !a.active } : a
      ),
    }));
    const target = state.automations.find((a) => a.id === automationId);
    if (API_MODE === 'supabase' && supabase && target) {
      void supabase.from('automations').update({ active: !target.active }).eq('id', automationId);
    }
  };

  const updateSettings: WeTrailContextValue['updateSettings'] = (patch) => {
    const mergedTexts = patch.texts
      ? ({ ...state.settings.texts, ...patch.texts } as AppTexts)
      : undefined;

    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
        texts: patch.texts
          ? ({ ...prev.settings.texts, ...patch.texts } as AppTexts)
          : prev.settings.texts,
      },
    }));
    if (API_MODE === 'supabase' && supabase) {
      void supabase
        .from('settings')
        .upsert(
          {
            id: 1,
            club_name: patch.clubName ?? state.settings.clubName,
            club_about: patch.clubAbout ?? state.settings.clubAbout,
            cancel_cutoff_hours: patch.cancelCutoffHours ?? state.settings.cancelCutoffHours,
            show_attendee_names: patch.showAttendeeNames ?? state.settings.showAttendeeNames,
            website_url: patch.websiteUrl ?? state.settings.websiteUrl,
            texts: mergedTexts ?? state.settings.texts ?? {},
          },
          { onConflict: 'id' }
        )
        .then(({ error }) => {
          if (error) {
            console.error('Supabase settings save error:', error);
            if (error.message.includes('texts') || error.message.includes('club_about')) {
              showToast(
                'השמירה נחסמה ב-Supabase: יש להריץ פעם אחת את קוד ה-SQL (003_health_alerts.sql) ב-SQL Editor'
              );
            } else {
              showToast(`שגיאה בשמירה למסד הנתונים: ${error.message}`);
            }
          } else {
            showToast('הגדרות וטקסטים נשמרו בהצלחה!');
          }
        });
      return;
    }
    showToast('הגדרות וטקסטים נשמרו בהצלחה!');
  };

  const updatePlanUpayMapping = (planId: string, upayPaymentUrl: string, upayProductCode: string) => {
    setState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === planId ? { ...p, upayPaymentUrl, upayProductCode } : p
      ),
    }));
    if (API_MODE === 'supabase' && supabase) {
      void supabase
        .from('plans')
        .update({ upay_payment_url: upayPaymentUrl, upay_product_code: upayProductCode || null })
        .eq('id', planId)
        .then(({ error }) => {
          if (error) showToast(`שגיאה בעדכון UPay: ${error.message}`);
          else showToast('מיפוי דף ה-UPay עודכן');
        });
      return;
    }
    showToast('מיפוי דף ה-UPay עודכן');
  };

  const savePlan: WeTrailContextValue['savePlan'] = async (planInput) => {
    const cleanCode =
      planInput.upayProductCode.trim() || `UPAY-PROD-${Date.now().toString().slice(-5)}`;
    const normalized: Omit<Plan, 'id'> = {
      name: planInput.name.trim(),
      type: planInput.type,
      price: Number(planInput.price) || 0,
      classesPerMonth:
        planInput.type === 'monthly_limited' ? Number(planInput.classesPerMonth) || 4 : undefined,
      punchCount: planInput.type === 'punch_card' ? Number(planInput.punchCount) || 8 : undefined,
      description: planInput.description.trim(),
      upayPaymentUrl: planInput.upayPaymentUrl.trim(),
      upayProductCode: cleanCode,
      active: planInput.active,
    };

    const isExistingUuid =
      planInput.id &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(planInput.id);

    if (API_MODE === 'supabase' && supabase) {
      const dbRow = {
        name: normalized.name,
        type: normalized.type,
        price: normalized.price,
        classes_per_month: normalized.classesPerMonth ?? null,
        punch_count: normalized.punchCount ?? null,
        description: normalized.description,
        upay_payment_url: normalized.upayPaymentUrl || null,
        upay_product_code: cleanCode,
        active: normalized.active,
      };

      if (isExistingUuid && planInput.id) {
        const { error } = await supabase.from('plans').update(dbRow).eq('id', planInput.id);
        if (error) {
          showToast(`שגיאה בעדכון המוצר: ${error.message}`);
          return;
        }
        setState((prev) => ({
          ...prev,
          plans: prev.plans.map((p) => (p.id === planInput.id ? { ...normalized, id: p.id } : p)),
        }));
        showToast('המנוי / המוצר עודכן ונשמר בהצלחה!');
      } else {
        const { data, error } = await supabase.from('plans').insert(dbRow).select('id').single();
        if (error || !data) {
          showToast(`שגיאה ביצירת מוצר חדש: ${error?.message || 'שגיאה לא ידועה'}`);
          return;
        }
        const created: Plan = { ...normalized, id: data.id };
        setState((prev) => ({
          ...prev,
          plans: [created, ...prev.plans],
        }));
        showToast('מנוי / מוצר חדש נוסף בהצלחה!');
      }
      return;
    }

    if (planInput.id) {
      setState((prev) => ({
        ...prev,
        plans: prev.plans.map((p) => (p.id === planInput.id ? { ...normalized, id: p.id } : p)),
      }));
      showToast('המנוי / המוצר עודכן בהצלחה!');
    } else {
      const created: Plan = { ...normalized, id: `plan-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        plans: [created, ...prev.plans],
      }));
      showToast('מנוי / מוצר חדש נוסף בהצלחה!');
    }
  };

  const deletePlan: WeTrailContextValue['deletePlan'] = async (planId) => {
    if (API_MODE === 'supabase' && supabase) {
      const { error } = await supabase.from('plans').delete().eq('id', planId);
      if (error) {
        // Foreign key constraint (existing subscriptions reference this plan) -> hide instead of hard-delete
        const { error: hideErr } = await supabase
          .from('plans')
          .update({ active: false })
          .eq('id', planId);
        if (hideErr) {
          showToast(`לא ניתן למחוק את המוצר: ${error.message}`);
          return;
        }
        setState((prev) => ({
          ...prev,
          plans: prev.plans.map((p) => (p.id === planId ? { ...p, active: false } : p)),
        }));
        showToast('למנוי זה יש כבר רוכשים — לכן הוא הוסתר מהמתאמנים במקום להימחק');
        return;
      }
    }
    setState((prev) => ({
      ...prev,
      plans: prev.plans.filter((p) => p.id !== planId),
    }));
    showToast('המנוי / המוצר הוסר בהצלחה');
  };

  const manualMatchPayment = (paymentId: string, memberId: string) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId
          ? { ...p, memberId, status: 'manually_matched', matchedAt: new Date().toISOString() }
          : p
      ),
    }));
    showToast('התשלום הותאם למתאמן');
  };

  return (
    <WeTrailContext.Provider
      value={{
        state,
        currentUser,
        theme,
        toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
        toast,
        showToast,
        pendingOtp,
        isLiveSyncing,
        checkMemberExists,
        requestEmailOtp,
        verifyEmailOtp,
        cancelPendingOtp,
        logout,
        switchDemoUser,
        resetDemoData,
        completeMemberRegistration,
        submitHealthDeclaration,
        bookClass,
        cancelBooking,
        requestSubscriptionCancel,
        simulateUpayWebhook,
        saveClass,
        duplicateClass,
        cancelClassByClub,
        deleteClasses,
        toggleAttendance,
        addWalkInAttendee,
        updateMemberAdmin,
        grantMemberGift,
        logHealthDeclarationView,
        completeAdminTask,
        toggleAutomation,
        updateSettings,
        updatePlanUpayMapping,
        savePlan,
        deletePlan,
        manualMatchPayment,
      }}
    >
      {children}
    </WeTrailContext.Provider>
  );
};

export function useWeTrail(): WeTrailContextValue {
  const ctx = useContext(WeTrailContext);
  if (!ctx) throw new Error('useWeTrail must be used inside WeTrailProvider');
  return ctx;
}
