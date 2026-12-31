import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  CreditCard,
  Download,
  Globe,
  HeartPulse,
  ListTodo,
  LogOut,
  MapPin,
  MessageCircle,
  Navigation,
  Plus,
  Smartphone,
  Trash2,
  Users,
} from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { DEFAULT_EVENT_TYPES, type ClassSession, type HealthQuestionItem, type Plan } from '../../types/wetrail';
import {
  buildWazeNavigationUrl,
  downloadGpxFile,
  formatDateFull,
  formatTime,
  generateWhatsAppPost,
  getClassKindLabel,
} from '../../utils/formatters';
import { EventEditorModal } from './EventEditorModal';
import { PlanEditorModal } from './PlanEditorModal';
import { AttendanceTab } from './AttendanceTab';
import { MembersTab } from './MembersTab';
import { ReportsTab } from './ReportsTab';
import { sendTestAdminAlertEmail, syncEventRegistrationWebhook } from '../../services/supabaseAdapter';

type AdminTab =
  | 'classes'
  | 'coach_classes'
  | 'attendance'
  | 'payments'
  | 'members'
  | 'tasks'
  | 'reports'
  | 'settings';

interface Props {
  onSwitchToMember: () => void;
}

export const AdminApp: React.FC<Props> = ({ onSwitchToMember }) => {
  const {
    state,
    currentUser,
    logout,
    duplicateClass,
    cancelClassByClub,
    deleteClasses,
    completeAdminTask,
    toggleAutomation,
    updateSettings,
    updatePlanUpayMapping,
    logHealthDeclarationView,
    showToast,
  } = useWeTrail();

  const isAdmin = currentUser?.role === 'admin';
  const [activeTab, setActiveTab] = useState<AdminTab>(isAdmin ? 'classes' : 'attendance');
  const [attendanceInitialClassId, setAttendanceInitialClassId] = useState<string | undefined>(undefined);
  const [paymentsSubTab, setPaymentsSubTab] = useState<'log' | 'products'>('log');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'auto_verified' | 'unmatched' | 'failed'>('all');
  const [paymentSearch, setPaymentSearch] = useState('');
  const [adminClassesScope, setAdminClassesScope] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming');
  const [adminClassSearch, setAdminClassSearch] = useState('');
  const [adminTypeFilter, setAdminTypeFilter] = useState<string>('all');
  const [editingClass, setEditingClass] = useState<ClassSession | null | undefined>(undefined);
  const [editingPlan, setEditingPlan] = useState<Plan | null | undefined>(undefined);
  const [cancelConfirmClass, setCancelConfirmClass] = useState<ClassSession | null>(null);
  const [cancelConfirmSeries, setCancelConfirmSeries] = useState<ClassSession[] | null>(null);
  const [editingSeries, setEditingSeries] = useState<ClassSession[] | undefined>(undefined);
  const [expandedSeriesKeys, setExpandedSeriesKeys] = useState<Record<string, boolean>>({});
  const [expandedHealthId, setExpandedHealthId] = useState<string | null>(null);
  const [clubCutoff, setClubCutoff] = useState(String(state.settings.cancelCutoffHours));
  const [websiteUrl, setWebsiteUrl] = useState(state.settings.websiteUrl);
  const [clubAbout, setClubAbout] = useState(state.settings.clubAbout);
  const [loginTitle, setLoginTitle] = useState(state.settings.texts?.loginTitle ?? '');
  const [loginSubtitle, setLoginSubtitle] = useState(state.settings.texts?.loginSubtitle ?? '');
  const [homeWelcomeBanner, setHomeWelcomeBanner] = useState(
    state.settings.texts?.homeWelcomeBanner ?? ''
  );
  const [infoShishitrailGuide, setInfoShishitrailGuide] = useState(
    state.settings.texts?.infoShishitrailGuide ?? ''
  );
  const [plansHeaderText, setPlansHeaderText] = useState(
    state.settings.texts?.plansHeaderText ?? ''
  );
  const [healthQuestions, setHealthQuestions] = useState<HealthQuestionItem[]>(
    state.settings.texts?.healthQuestions ?? [
      { id: 'hq-1', text: 'יש לי מגבלה רפואית שמשפיעה על פעילות גופנית' },
      { id: 'hq-2', text: 'אני נוטל/ת תרופות באופן קבוע' },
      { id: 'hq-3', text: 'הרגשתי כאב בחזה או סחרחורת בזמן מאמץ' },
    ]
  );
  const [healthConsentText, setHealthConsentText] = useState(
    state.settings.texts?.healthConsentText ??
      'אני מצהיר/ה שהפרטים נכונים, שאני כשיר/ה לפעילות גופנית ושאעדכן על כל שינוי רפואי.'
  );
  const [adminAlertEmail, setAdminAlertEmail] = useState(
    state.settings.texts?.adminAlertEmail ?? 'wetrail.club@gmail.com'
  );
  const [googleSheetsWebhookUrl, setGoogleSheetsWebhookUrl] = useState(
    state.settings.texts?.googleSheetsWebhookUrl ?? ''
  );
  const [isTestingAlertEmail, setIsTestingAlertEmail] = useState(false);
  const [isTestingSheets, setIsTestingSheets] = useState(false);
  const [webhookEventName, setWebhookEventName] = useState('');
  const [pushStatus, setPushStatus] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  useEffect(() => {
    setClubCutoff(String(state.settings.cancelCutoffHours));
    setWebsiteUrl(state.settings.websiteUrl);
    setClubAbout(state.settings.clubAbout);
    if (state.settings.texts) {
      if (state.settings.texts.loginTitle !== undefined) setLoginTitle(state.settings.texts.loginTitle);
      if (state.settings.texts.loginSubtitle !== undefined) setLoginSubtitle(state.settings.texts.loginSubtitle);
      if (state.settings.texts.homeWelcomeBanner !== undefined)
        setHomeWelcomeBanner(state.settings.texts.homeWelcomeBanner);
      if (state.settings.texts.infoShishitrailGuide !== undefined)
        setInfoShishitrailGuide(state.settings.texts.infoShishitrailGuide);
      if (state.settings.texts.plansHeaderText !== undefined)
        setPlansHeaderText(state.settings.texts.plansHeaderText);
      if (state.settings.texts.healthQuestions && state.settings.texts.healthQuestions.length > 0) {
        setHealthQuestions(state.settings.texts.healthQuestions);
      }
      if (state.settings.texts.healthConsentText !== undefined) {
        setHealthConsentText(state.settings.texts.healthConsentText);
      }
      if (state.settings.texts.adminAlertEmail !== undefined) {
        setAdminAlertEmail(state.settings.texts.adminAlertEmail);
      }
      if (state.settings.texts.googleSheetsWebhookUrl !== undefined) {
        setGoogleSheetsWebhookUrl(state.settings.texts.googleSheetsWebhookUrl);
      }
    }
  }, [state.settings]);

  useEffect(() => {
    if (!isAdmin && activeTab !== 'attendance' && activeTab !== 'coach_classes') {
      setActiveTab('attendance');
    } else if (isAdmin && activeTab === 'coach_classes') {
      setActiveTab('classes');
    }
  }, [isAdmin, activeTab]);

  if (!currentUser) return null;

  const openTasksCount = state.adminTasks.filter((t) => t.status === 'open').length;
  const autoVerifiedCount = state.payments.filter((p) => p.status === 'auto_verified').length;

  const handleDuplicate = (clsId: string) => {
    const cloned = duplicateClass(clsId);
    if (cloned) setEditingClass(cloned);
  };

  const handleCopyWa = async (cls: ClassSession) => {
    const post = generateWhatsAppPost(cls, state.settings.websiteUrl);
    try {
      await navigator.clipboard.writeText(post);
      showToast('הודעת הוואטסאפ הועתקה ללוח!');
    } catch {
      showToast('ניתן לשתף ממסך עריכת האירוע');
    }
  };

  return (
    <div className="wt-shell wt-shell--admin">
      <header className="wt-header">
        <div className="wt-header-top">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="wt-chip wt-chip--coral" style={{ fontSize: 12 }}>
                {isAdmin ? 'ניהול' : 'מאמן'}
              </span>
              <button type="button" className="wt-icon-btn" onClick={onSwitchToMember}>
                <Smartphone size={14} />
                תצוגת מתאמן
              </button>
              <button type="button" className="wt-icon-btn" onClick={logout} title="התנתקות">
                <LogOut size={14} />
              </button>
            </div>
            <div className="wt-header-sub">
              מחובר/ת כ-{currentUser.name}
              {isAdmin ? ' · שליטה מלאה ופרסום בנגיעה אחת' : ' · אימונים ונוכחות בלבד'}
            </div>
          </div>

          <div className="wt-brand" style={{ direction: 'ltr' }}>
            <img
              src="/icons/wetrail-logo.png"
              alt={state.settings.clubName}
              style={{ height: 40, width: 'auto', display: 'block' }}
            />
          </div>
        </div>

        <nav className="wt-tabs" aria-label="תפריט ניהול">
          {isAdmin ? (
            <>
              <button
                type="button"
                className={`wt-tab ${activeTab === 'classes' ? 'active' : ''}`}
                onClick={() => setActiveTab('classes')}
              >
                אימונים ופרסום
              </button>
              <button
                type="button"
                className={`wt-tab ${activeTab === 'attendance' ? 'active' : ''}`}
                onClick={() => setActiveTab('attendance')}
              >
                נוכחות
              </button>
              <button
                type="button"
                className={`wt-tab ${activeTab === 'payments' ? 'active' : ''}`}
                onClick={() => setActiveTab('payments')}
              >
                UPay ותשלומים
              </button>
              <button
                type="button"
                className={`wt-tab ${activeTab === 'members' ? 'active' : ''}`}
                onClick={() => setActiveTab('members')}
              >
                מתאמנים
              </button>
              <button
                type="button"
                className={`wt-tab ${activeTab === 'tasks' ? 'active' : ''}`}
                onClick={() => setActiveTab('tasks')}
              >
                משימות ({openTasksCount})
              </button>
              <button
                type="button"
                className={`wt-tab ${activeTab === 'reports' ? 'active' : ''}`}
                onClick={() => setActiveTab('reports')}
              >
                דוחות
              </button>
              <button
                type="button"
                className={`wt-tab ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
              >
                אוטומציות והגדרות
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`wt-tab ${activeTab === 'attendance' ? 'active' : ''}`}
                onClick={() => setActiveTab('attendance')}
              >
                נוכחות באימונים שלי
              </button>
              <button
                type="button"
                className={`wt-tab ${activeTab === 'coach_classes' ? 'active' : ''}`}
                onClick={() => setActiveTab('coach_classes')}
              >
                האימונים שלי
              </button>
            </>
          )}
        </nav>
      </header>

      <main className="wt-main">
        {/* TAB 1: CLASSES & ILAN ONE-TOUCH PUBLISHING */}
        {isAdmin && activeTab === 'classes' ? (
          <>
            <div className="wt-sec">
              <span>לוח אימונים, שישיטרייל ואירועי פרימיום</span>
              <button
                type="button"
                className="wt-btn wt-btn--sm"
                onClick={() => setEditingClass(null)}
              >
                <Plus size={15} /> אימון / אירוע חדש
              </button>
            </div>

            <div className="wt-pills" style={{ marginTop: 0 }}>
              <button
                type="button"
                className={`wt-pill ${adminClassesScope === 'upcoming' ? 'active' : ''}`}
                onClick={() => setAdminClassesScope('upcoming')}
              >
                היום ועתידיים
              </button>
              <button
                type="button"
                className={`wt-pill ${adminClassesScope === 'past' ? 'active' : ''}`}
                onClick={() => setAdminClassesScope('past')}
              >
                אירועי עבר (לשכפול)
              </button>
              {(() => {
                const cancelledList = state.classes.filter((c) => c.status === 'cancelled');
                if (cancelledList.length === 0) return null;
                return (
                  <>
                    <button
                      type="button"
                      className={`wt-pill ${adminClassesScope === 'cancelled' ? 'active' : ''}`}
                      onClick={() => setAdminClassesScope('cancelled')}
                    >
                      מבוטלים ({cancelledList.length})
                    </button>
                    <button
                      type="button"
                      className="wt-pill"
                      style={{ color: '#b42318', borderColor: '#b42318' }}
                      onClick={() => deleteClasses(cancelledList.map((c) => c.id))}
                    >
                      <Trash2 size={12} style={{ verticalAlign: 'middle' }} /> נקה את כל המבוטלים ({cancelledList.length})
                    </button>
                  </>
                );
              })()}
            </div>

            {/* Category filter tabs: Regular / ShishiTrail / Weekly Route / Other / Custom */}
            {(() => {
              const allTypes = [
                ...DEFAULT_EVENT_TYPES,
                ...(state.settings.texts?.customEventTypes || []).filter(
                  (ct) => !DEFAULT_EVENT_TYPES.some((d) => d.slug === ct.slug)
                ),
              ];
              return (
                <div className="wt-pills" style={{ marginTop: 4, marginBottom: 10 }}>
                  <button
                    type="button"
                    className={`wt-pill ${adminTypeFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setAdminTypeFilter('all')}
                  >
                    הכול
                  </button>
                  {allTypes.map((et) => (
                    <button
                      key={et.slug}
                      type="button"
                      className={`wt-pill ${adminTypeFilter === et.slug ? 'active' : ''}`}
                      onClick={() => setAdminTypeFilter(et.slug)}
                    >
                      {et.label}
                    </button>
                  ))}
                </div>
              );
            })()}

            <input
              className="wt-input"
              style={{ marginBottom: 14 }}
              placeholder="חיפוש מהיר לפי שם מסלול או אירוע (למשל: אורן, סטף, רמון)..."
              value={adminClassSearch}
              onChange={(e) => setAdminClassSearch(e.target.value)}
            />

            <div className="wt-admin-cols">
              {(() => {
                const allTypes = [
                  ...DEFAULT_EVENT_TYPES,
                  ...(state.settings.texts?.customEventTypes || []).filter(
                    (ct) => !DEFAULT_EVENT_TYPES.some((d) => d.slug === ct.slug)
                  ),
                ];
                const getTypeSlug = (c: ClassSession) =>
                  c.eventTypeSlug || (c.kind === 'premium_event' ? 'other_events' : c.kind);
                const getTypeLabel = (c: ClassSession) => {
                  const slug = getTypeSlug(c);
                  return allTypes.find((t) => t.slug === slug)?.label || getClassKindLabel(c.kind);
                };

                const nowDate = new Date();
                const startOfTodayMs = new Date(
                  nowDate.getFullYear(),
                  nowDate.getMonth(),
                  nowDate.getDate()
                ).getTime();
                const endOfTodayMs = startOfTodayMs + 24 * 60 * 60 * 1000;

                const filteredSorted = state.classes
                  .filter((c) => {
                    if (adminClassesScope === 'cancelled') return c.status === 'cancelled';
                    if (c.status === 'cancelled') return false;
                    // Keep ALL of today's events visible in "היום ועתידיים" for the full day!
                    return adminClassesScope === 'upcoming'
                      ? new Date(c.endsAt).getTime() >= startOfTodayMs
                      : new Date(c.endsAt).getTime() < startOfTodayMs;
                  })
                  .filter((c) =>
                    adminTypeFilter === 'all' ? true : getTypeSlug(c) === adminTypeFilter
                  )
                  .filter((c) => {
                    const q = adminClassSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      c.title.toLowerCase().includes(q) ||
                      (c.description || '').toLowerCase().includes(q) ||
                      (c.meetingPoint || '').toLowerCase().includes(q)
                    );
                  })
                  .slice()
                  .sort((a, b) =>
                    adminClassesScope === 'upcoming'
                      ? new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
                      : new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime()
                  );

                // Collapse recurring REGULAR trainings into ONE Master Card in upcoming admin view!
                type DisplayEntry = {
                  key: string;
                  primary: ClassSession;
                  seriesOccurrences: ClassSession[];
                  isMasterRecurring: boolean;
                };

                const entries: DisplayEntry[] = [];
                if (adminClassesScope === 'upcoming') {
                  const regularBuckets = new Map<string, ClassSession[]>();
                  // Group by seriesId OR (title + weekday) so DST 1-hour shifts NEVER split a recurring regular cycle!
                  const getRegKey = (c: ClassSession) => {
                    if (c.seriesId) return `ser:${c.seriesId}`;
                    const d = new Date(c.startsAt);
                    return `auto:${c.title.trim().toLowerCase()}|d${d.getDay()}`;
                  };

                  filteredSorted.forEach((c) => {
                    if (c.kind === 'regular' && c.status === 'scheduled') {
                      const k = getRegKey(c);
                      const arr = regularBuckets.get(k) || [];
                      arr.push(c);
                      regularBuckets.set(k, arr);
                    }
                  });

                  const emittedKeys = new Set<string>();
                  filteredSorted.forEach((c) => {
                    if (c.kind === 'regular' && c.status === 'scheduled') {
                      const k = getRegKey(c);
                      const group = regularBuckets.get(k) || [c];
                      if (group.length > 1 || c.isRecurring) {
                        if (emittedKeys.has(k)) return;
                        emittedKeys.add(k);
                        entries.push({
                          key: k,
                          primary: group[0],
                          seriesOccurrences: group,
                          isMasterRecurring: true,
                        });
                        return;
                      }
                    }
                    entries.push({
                      key: c.id,
                      primary: c,
                      seriesOccurrences: [c],
                      isMasterRecurring: false,
                    });
                  });
                } else {
                  filteredSorted.forEach((c) => {
                    entries.push({
                      key: c.id,
                      primary: c,
                      seriesOccurrences: [c],
                      isMasterRecurring: false,
                    });
                  });
                }

                const hebDays = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

                return entries.map((entry) => {
                  const cls = entry.primary;
                  const booked = state.bookings.filter(
                    (b) => b.classId === cls.id && (b.status === 'booked' || b.status === 'attended')
                  ).length;
                  const isExpanded = Boolean(expandedSeriesKeys[entry.key]);
                  const startMs = new Date(cls.startsAt).getTime();
                  const isTodayEvent = startMs >= startOfTodayMs && startMs < endOfTodayMs;
                  const dayLabel = hebDays[new Date(cls.startsAt).getDay()];

                  return (
                    <div
                      key={entry.key}
                      className="wt-card"
                      style={
                        entry.isMasterRecurring
                          ? { borderColor: 'var(--wt-coral)', borderWidth: 1.5 }
                          : isTodayEvent
                            ? { borderColor: '#100836', borderWidth: 1.5 }
                            : undefined
                      }
                    >
                      {cls.coverImageUrl ? (
                        <img
                          src={cls.coverImageUrl}
                          alt={cls.title}
                          className="wt-cover"
                          style={{ height: 115 }}
                        />
                      ) : null}
                      <div className="wt-row wt-row--baseline">
                        <span className="wt-title">{cls.title}</span>
                        <span className="wt-time" style={{ fontSize: 20 }}>
                          {formatTime(cls.startsAt)}
                        </span>
                      </div>
                      <div className="wt-meta">
                        {entry.isMasterRecurring
                          ? `כל יום ${dayLabel} · מופע קרוב: ${formatDateFull(cls.startsAt)} · ${cls.trainerName} · רשומים לקרוב ${booked}/${cls.capacity}`
                          : `${formatDateFull(cls.startsAt)} · ${cls.trainerName} · רשומים ${booked}/${cls.capacity}`}
                      </div>
                      {cls.meetingPoint ? (
                        <div className="wt-meta" style={{ marginTop: 4 }}>
                          <MapPin size={12} style={{ verticalAlign: 'middle' }} /> {cls.meetingPoint}
                        </div>
                      ) : null}
                      {cls.description ? (
                        <div
                          className="wt-meta"
                          style={{
                            marginTop: 6,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {cls.description}
                        </div>
                      ) : null}

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                        {isTodayEvent ? (
                          <span className="wt-chip wt-chip--coral">📅 היום</span>
                        ) : null}
                        {entry.isMasterRecurring ? (
                          <span className="wt-chip wt-chip--coral">
                            🔄 אימון מחזורי קבוע · {entry.seriesOccurrences.length} מופעים קרובים
                          </span>
                        ) : null}
                        <span
                          className={`wt-chip ${
                            cls.status === 'cancelled'
                              ? 'wt-chip--danger'
                              : cls.kind === 'premium_event'
                                ? 'wt-chip--coral'
                                : cls.kind === 'shishitrail'
                                  ? 'wt-chip--info'
                                  : ''
                          }`}
                        >
                          {cls.status === 'cancelled' ? 'בוטל ע״י המועדון' : getTypeLabel(cls)}
                        </span>
                        {cls.publishToApp ? (
                          <span className="wt-chip wt-chip--ok">
                            <Smartphone size={11} /> אפליקציה
                          </span>
                        ) : null}
                        {cls.publishToWebsite ? (
                          <span className="wt-chip wt-chip--ok">
                            <Globe size={11} /> אתר WeTrail
                          </span>
                        ) : null}
                        {cls.gpxFiles.length > 0 ? (
                          <span className="wt-chip">{cls.gpxFiles.length} GPX</span>
                        ) : null}
                        {cls.featured ? (
                          <span className="wt-chip wt-chip--coral">⭐ מודגש במידע כללי</span>
                        ) : null}
                        {cls.grantsShishitrailCount > 0 ? (
                          <span className="wt-chip wt-chip--coral">
                            🎁 +{cls.grantsShishitrailCount} שישיטרייל
                          </span>
                        ) : null}
                      </div>

                      {/* Quick actions: Master Recurring Series Edit vs Individual Class Edit */}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                        {entry.isMasterRecurring && entry.seriesOccurrences.length > 1 ? (
                          <>
                            <button
                              type="button"
                              className="wt-btn wt-btn--sm"
                              onClick={() => {
                                setEditingSeries(entry.seriesOccurrences);
                                setEditingClass(cls);
                              }}
                            >
                              🔄 עריכת כל הסדרה ({entry.seriesOccurrences.length})
                            </button>
                            <button
                              type="button"
                              className="wt-btn wt-btn--outline wt-btn--sm"
                              onClick={() =>
                                setExpandedSeriesKeys((prev) => ({
                                  ...prev,
                                  [entry.key]: !prev[entry.key],
                                }))
                              }
                            >
                              {isExpanded ? 'הסתר תאריכים' : `תאריכים בודדים (${entry.seriesOccurrences.length})`}
                            </button>
                            <button
                              type="button"
                              className="wt-btn wt-btn--danger wt-btn--sm"
                              onClick={() => setCancelConfirmSeries(entry.seriesOccurrences)}
                            >
                              <Trash2 size={13} /> מחיקת / ביטול הסדרה
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="wt-btn wt-btn--sm"
                              onClick={() => handleDuplicate(cls.id)}
                            >
                              <Copy size={13} /> שכפל אירוע
                            </button>
                            <button
                              type="button"
                              className="wt-btn wt-btn--outline wt-btn--sm"
                              onClick={() => {
                                setEditingSeries(undefined);
                                setEditingClass(cls);
                              }}
                            >
                              עריכה ופרסום
                            </button>
                            <button
                              type="button"
                              className="wt-btn wt-btn--outline wt-btn--sm"
                              onClick={() => handleCopyWa(cls)}
                            >
                              <MessageCircle size={13} /> וואטסאפ
                            </button>
                            {cls.status !== 'cancelled' ? (
                              <button
                                type="button"
                                className="wt-btn wt-btn--danger wt-btn--sm"
                                onClick={() => setCancelConfirmClass(cls)}
                              >
                                <Trash2 size={13} /> ביטול / מחיקה
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="wt-btn wt-btn--danger wt-btn--sm"
                                onClick={() => deleteClasses([cls.id])}
                              >
                                <Trash2 size={13} /> מחק לצמיתות
                              </button>
                            )}
                          </>
                        )}
                      </div>

                      {/* Expandable list of individual dates inside the Master Recurring Series */}
                      {entry.isMasterRecurring && isExpanded ? (
                        <div
                          style={{
                            marginTop: 12,
                            paddingTop: 10,
                            borderTop: '1px solid var(--wt-border)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                          }}
                        >
                          {entry.seriesOccurrences.map((occ) => (
                            <div
                              key={occ.id}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 8,
                                padding: '6px 10px',
                                borderRadius: 10,
                                background: 'var(--wt-surface-subtle)',
                                fontSize: 13,
                              }}
                            >
                              <span>
                                <strong>{formatDateFull(occ.startsAt)}</strong> · {formatTime(occ.startsAt)}
                                {occ.meetingPoint ? ` · 📍 ${occ.meetingPoint}` : ''}
                              </span>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className="wt-pill"
                                  style={{ fontSize: 11.5, padding: '3px 9px' }}
                                  onClick={() => {
                                    setEditingSeries(undefined);
                                    setEditingClass(occ);
                                  }}
                                >
                                  ערוך תאריך זה
                                </button>
                                <button
                                  type="button"
                                  className="wt-pill"
                                  style={{ fontSize: 11.5, padding: '3px 9px', color: '#b42318' }}
                                  onClick={() => setCancelConfirmClass(occ)}
                                >
                                  בטל
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                });
              })()}
            </div>
          </>
        ) : null}

        {/* COACH TAB: MY ASSIGNED CLASSES (Read-only schedule + Waze/GPX + open Attendance) */}
        {!isAdmin && activeTab === 'coach_classes' ? (
          <>
            <div className="wt-sec">
              <span>האימונים שאני מאמן/ת</span>
              <span className="wt-chip wt-chip--info">צפייה בלבד · ללא עריכת לוח</span>
            </div>
            {state.classes
              .filter(
                (c) =>
                  (c.trainerId === currentUser.id || Boolean(c.trainerIds?.includes(currentUser.id))) &&
                  c.status === 'scheduled'
              )
              .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
              .map((cls) => {
                const booked = state.bookings.filter(
                  (b) => b.classId === cls.id && (b.status === 'booked' || b.status === 'attended')
                ).length;
                return (
                  <div key={cls.id} className="wt-card">
                    <div className="wt-row wt-row--baseline">
                      <span className="wt-title">{cls.title}</span>
                      <span className="wt-time" style={{ fontSize: 20 }}>
                        {formatTime(cls.startsAt)}
                      </span>
                    </div>
                    <div className="wt-meta">
                      {formatDateFull(cls.startsAt)} · רשומים {booked}/{cls.capacity}
                    </div>
                    {cls.meetingPoint ? (
                      <div className="wt-meta">
                        <MapPin size={12} style={{ verticalAlign: 'middle' }} /> {cls.meetingPoint}
                      </div>
                    ) : null}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                      <button
                        type="button"
                        className="wt-btn wt-btn--sm"
                        onClick={() => {
                          setAttendanceInitialClassId(cls.id);
                          setActiveTab('attendance');
                        }}
                      >
                        <ClipboardCheck size={14} /> פתח רשימת נוכחות
                      </button>
                      {buildWazeNavigationUrl(cls.wazeUrl, cls.meetingPoint) ? (
                        <a
                          href={buildWazeNavigationUrl(cls.wazeUrl, cls.meetingPoint)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="wt-btn wt-btn--outline wt-btn--sm"
                        >
                          <Navigation size={14} /> Waze
                        </a>
                      ) : null}
                      {cls.gpxFiles.map((gpx) => (
                        <button
                          key={gpx.id}
                          type="button"
                          className="wt-btn wt-btn--outline wt-btn--sm"
                          onClick={() => {
                            downloadGpxFile(gpx);
                            showToast(`ירד קובץ ${gpx.name}`);
                          }}
                        >
                          <Download size={14} /> {gpx.name}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
          </>
        ) : null}

        {/* TAB 2: ATTENDANCE (Coach & Admin) */}
        {activeTab === 'attendance' ? (
          <AttendanceTab
            initialClassId={attendanceInitialClassId}
            onEditClass={
              isAdmin
                ? (cls) => {
                    setEditingSeries(undefined);
                    setEditingClass(cls);
                  }
                : undefined
            }
          />
        ) : null}

        {/* TAB 3: AUTOMATIC UPAY PAYMENTS & PRODUCT MAPPING */}
        {isAdmin && activeTab === 'payments' ? (
          <>
            <div className="wt-card wt-card--navy" style={{ marginTop: 14 }}>
              <div className="wt-row">
                <div>
                  <div className="wt-title" style={{ fontSize: 18 }}>
                    אימות אוטומטי 100% מול UPay Webhook
                  </div>
                  <div className="wt-meta">
                    אומתו אוטומטית: <strong>{autoVerifiedCount} עסקאות</strong> · ללא צורך באימות ידני
                    בשוטף. כל עסקה מאושרת פותחת מיד מנוי / מתנות שישיטרייל.
                  </div>
                </div>
                <span className="wt-chip wt-chip--ok">Webhook פעיל</span>
              </div>
            </div>

            {/* Internal Sub-Tabs: Payments Log (Frequent, Default) vs Products/Plans (One-Time Setup) */}
            <div className="wt-seg" style={{ marginTop: 12, marginBottom: 12 }}>
              <button
                type="button"
                className={paymentsSubTab === 'log' ? 'active' : ''}
                onClick={() => setPaymentsSubTab('log')}
              >
                💳 יומן אישורי תשלום ({state.payments.length})
              </button>
              <button
                type="button"
                className={paymentsSubTab === 'products' ? 'active' : ''}
                onClick={() => setPaymentsSubTab('products')}
              >
                🏷️ מנויים ומוצרים ({state.plans.length})
              </button>
            </div>

            {paymentsSubTab === 'log' ? (
              (() => {
                const chronologicalPayments = [...state.payments]
                  .sort(
                    (a, b) =>
                      new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
                  )
                  .filter((p) =>
                    paymentStatusFilter === 'all' ? true : p.status === paymentStatusFilter
                  )
                  .filter((p) => {
                    const q = paymentSearch.trim().toLowerCase();
                    if (!q) return true;
                    const member = p.memberId
                      ? state.members.find((m) => m.id === p.memberId)
                      : undefined;
                    return [
                      member?.name,
                      p.payerName,
                      p.payerEmail,
                      p.payerPhone,
                      p.productLabel,
                      p.upayProductCode,
                      p.upayTxId,
                      p.last4,
                    ]
                      .filter(Boolean)
                      .some((v) => String(v).toLowerCase().includes(q));
                  });

                const filteredTotal = chronologicalPayments.reduce(
                  (sum, p) => sum + (p.status !== 'failed' ? Number(p.amount) || 0 : 0),
                  0
                );

                return (
                  <>
                    <div className="wt-sec" style={{ marginTop: 4 }}>
                      <span>
                        יומן אישורי תשלום · סדר כרונולוגי (החדש למעלה) · ₪
                        {filteredTotal.toLocaleString('he-IL')}
                      </span>
                      <button
                        type="button"
                        className="wt-btn wt-btn--outline wt-btn--sm"
                        onClick={() => window.location.reload()}
                      >
                        🔄 רענון תשלומים
                      </button>
                    </div>

                    <div className="wt-pills" style={{ marginTop: 0, marginBottom: 10 }}>
                      <button
                        type="button"
                        className={`wt-pill ${paymentStatusFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setPaymentStatusFilter('all')}
                      >
                        הכול ({state.payments.length})
                      </button>
                      <button
                        type="button"
                        className={`wt-pill ${paymentStatusFilter === 'auto_verified' ? 'active' : ''}`}
                        onClick={() => setPaymentStatusFilter('auto_verified')}
                      >
                        אומת אוטומטית ✓
                      </button>
                      <button
                        type="button"
                        className={`wt-pill ${paymentStatusFilter === 'unmatched' ? 'active' : ''}`}
                        onClick={() => setPaymentStatusFilter('unmatched')}
                      >
                        ממתין לשיוך
                      </button>
                      <button
                        type="button"
                        className={`wt-pill ${paymentStatusFilter === 'failed' ? 'active' : ''}`}
                        onClick={() => setPaymentStatusFilter('failed')}
                      >
                        נכשל
                      </button>
                    </div>

                    <input
                      className="wt-input"
                      style={{ marginBottom: 12 }}
                      placeholder="חיפוש לפי שם משלם, טלפון, אימייל, מוצר או מזהה עסקה..."
                      value={paymentSearch}
                      onChange={(e) => setPaymentSearch(e.target.value)}
                    />

                    {chronologicalPayments.length === 0 ? (
                      <div className="wt-card">
                        <div className="wt-meta" style={{ marginTop: 0 }}>
                          {state.payments.length === 0
                            ? 'עדיין לא נרשמו תשלומי UPay חדשים. ברגע שמתאמן משלים תשלום בקישור עם Webhook — העסקה תופיע כאן אוטומטית.'
                            : 'לא נמצאו תשלומים התואמים לסינון או לחיפוש.'}
                        </div>
                      </div>
                    ) : (
                      chronologicalPayments.map((p) => {
                        const member = p.memberId
                          ? state.members.find((m) => m.id === p.memberId)
                          : undefined;
                        const displayPayer =
                          member?.name || p.payerName || p.payerEmail || p.payerPhone || 'משלם';
                        return (
                          <div key={p.id} className="wt-card">
                            <div className="wt-row">
                              <div>
                                <div className="wt-title" style={{ fontSize: 16 }}>
                                  ₪{p.amount} · {p.productLabel}
                                </div>
                                <div className="wt-meta">
                                  <strong>{displayPayer}</strong>
                                  {p.payerPhone ? ` · ${p.payerPhone}` : ''}
                                  {p.payerEmail && p.payerEmail !== displayPayer
                                    ? ` · ${p.payerEmail}`
                                    : ''}
                                </div>
                                <div className="wt-meta">
                                  {new Date(p.receivedAt).toLocaleString('he-IL')} · מזהה{' '}
                                  {p.upayTxId}
                                  {p.last4 ? ` · ****${p.last4}` : ''}
                                </div>
                              </div>
                              <span
                                className={`wt-chip ${
                                  p.status === 'auto_verified'
                                    ? 'wt-chip--ok'
                                    : p.status === 'failed'
                                      ? 'wt-chip--danger'
                                      : 'wt-chip--warn'
                                }`}
                              >
                                {p.status === 'auto_verified'
                                  ? 'אומת אוטומטית ✓'
                                  : p.status === 'failed'
                                    ? 'חיוב נכשל'
                                    : 'ממתין לשיוך'}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </>
                );
              })()
            ) : (
              <>
                <div className="wt-sec" style={{ marginTop: 4 }}>
                  <span>ניהול סוגי מנויים, כרטיסיות ומוצרים (UPay)</span>
                  <button
                    type="button"
                    className="wt-btn wt-btn--sm"
                    onClick={() => setEditingPlan(null)}
                  >
                    <Plus size={15} /> מנוי / מוצר חדש
                  </button>
                </div>
                <div className="wt-admin-cols">
                  {state.plans.map((plan) => (
                    <div
                      key={plan.id}
                      className="wt-card"
                      style={!plan.active ? { opacity: 0.65 } : undefined}
                    >
                      <div className="wt-row">
                        <div>
                          <div className="wt-title" style={{ fontSize: 16 }}>
                            {plan.name} · ₪{plan.price}
                          </div>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                            <span className="wt-chip wt-chip--info" dir="ltr">
                              {plan.upayProductCode || 'ללא קוד'}
                            </span>
                            <span
                              className={`wt-chip ${plan.active ? 'wt-chip--ok' : 'wt-chip--warn'}`}
                            >
                              {plan.active ? 'מוצג למתאמנים' : 'מוסתר'}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="wt-btn wt-btn--outline wt-btn--sm"
                          onClick={() => setEditingPlan(plan)}
                        >
                          עריכת מלל וקישור
                        </button>
                      </div>
                      {plan.description ? (
                        <div className="wt-meta" style={{ marginTop: 8 }}>
                          {plan.description}
                        </div>
                      ) : null}
                      <label className="wt-label" style={{ marginTop: 10 }}>
                        קישור מהיר לדף התשלום ב-UPay
                      </label>
                      <input
                        className="wt-input"
                        dir="ltr"
                        defaultValue={plan.upayPaymentUrl}
                        placeholder="https://app.upay.co.il/..."
                        onBlur={(e) => {
                          if (e.target.value.trim() !== (plan.upayPaymentUrl || '').trim()) {
                            updatePlanUpayMapping(
                              plan.id,
                              e.target.value.trim(),
                              plan.upayProductCode
                            );
                          }
                        }}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        ) : null}

        {/* TAB 4: MEMBERS */}
        {isAdmin && activeTab === 'members' ? <MembersTab /> : null}

        {/* TAB 5: ADMIN TASKS & HEALTH DECLARATION ALERTS */}
        {isAdmin && activeTab === 'tasks' ? (
          <>
            <div className="wt-sec">משימות והתראות מנהלת ({openTasksCount} פתוחות)</div>
            {state.adminTasks.length === 0 ? (
              <div className="wt-card">
                <div className="wt-meta" style={{ marginTop: 0 }}>
                  אין כרגע משימות פתוחות. בכל פעם שמתאמן חדש ממלא הצהרת בריאות או מבקש ביטול —
                  תופיע כאן התראה אוטומטית.
                </div>
              </div>
            ) : (
              state.adminTasks.map((task) => {
                const isHealthFlag = task.type === 'health_flag_review';
                const isNewHealth = task.type === 'new_health_declaration';
                const isNewReg = task.type === 'new_event_registration';
                return (
                  <div
                    key={task.id}
                    className="wt-card"
                    style={
                      isHealthFlag && task.status === 'open'
                        ? { borderRight: '4px solid #C62828' }
                        : (isNewHealth || isNewReg) && task.status === 'open'
                          ? { borderRight: '4px solid #E4705A' }
                          : undefined
                    }
                  >
                    <div className="wt-row">
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span className="wt-title" style={{ fontSize: 16 }}>
                            {task.title}
                          </span>
                          {isHealthFlag ? (
                            <span className="wt-chip wt-chip--danger">דגל רפואי</span>
                          ) : isNewHealth ? (
                            <span className="wt-chip wt-chip--info">הצהרת בריאות</span>
                          ) : isNewReg ? (
                            <span className="wt-chip wt-chip--coral">רישום חדש</span>
                          ) : null}
                        </div>
                        {task.subtitle ? <div className="wt-meta">{task.subtitle}</div> : null}
                        <div className="wt-meta">
                          {new Date(task.createdAt).toLocaleString('he-IL')}
                          {task.dueDate ? ` · יעד לביצוע: ${task.dueDate}` : ''}
                        </div>
                      </div>
                      {task.status === 'open' ? (
                        <button
                          type="button"
                          className="wt-btn wt-btn--sm"
                          onClick={() => completeAdminTask(task.id)}
                        >
                          <CheckCircle2 size={14} /> סמן כטופל
                        </button>
                      ) : (
                        <span className="wt-chip wt-chip--ok">טופל ✓</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            <div className="wt-sec" style={{ marginTop: 22 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <HeartPulse size={16} color="#E4705A" />
                הצהרות בריאות שהתקבלו ({state.healthDeclarations.length})
              </span>
            </div>
            {state.healthDeclarations.length === 0 ? (
              <div className="wt-card">
                <div className="wt-meta" style={{ marginTop: 0 }}>
                  עדיין לא התקבלו הצהרות בריאות.
                </div>
              </div>
            ) : (
              state.healthDeclarations
                .slice()
                .sort((a, b) => new Date(b.declaredAt).getTime() - new Date(a.declaredAt).getTime())
                .map((hd) => {
                  const member = state.members.find((m) => m.id === hd.memberId);
                  const isOpen = expandedHealthId === hd.id;
                  return (
                    <div
                      key={hd.id}
                      className="wt-card"
                      style={hd.hasFlags ? { borderRight: '4px solid #C62828' } : undefined}
                    >
                      <div className="wt-row">
                        <div style={{ flex: 1 }}>
                          <div className="wt-title" style={{ fontSize: 16 }}>
                            {member?.name ?? 'מתאמן/ת'}
                          </div>
                          <div className="wt-meta">
                            נחתם ב-{new Date(hd.declaredAt).toLocaleString('he-IL')} · תקף עד{' '}
                            {new Date(hd.validUntil).toLocaleDateString('he-IL')}
                            {member?.phone && !member.phone.startsWith('pending-')
                              ? ` · ${member.phone}`
                              : ''}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className={`wt-chip ${hd.hasFlags ? 'wt-chip--danger' : 'wt-chip--ok'}`}>
                            {hd.hasFlags ? '⚠️ דגל רפואי' : 'תקין ✓'}
                          </span>
                          <button
                            type="button"
                            className="wt-btn wt-btn--outline wt-btn--sm"
                            onClick={() => {
                              if (!isOpen) logHealthDeclarationView(hd.memberId);
                              setExpandedHealthId(isOpen ? null : hd.id);
                            }}
                          >
                            {isOpen ? 'סגירה' : 'תשובות'}
                          </button>
                        </div>
                      </div>

                      {isOpen ? (
                        <div
                          style={{
                            marginTop: 12,
                            paddingTop: 10,
                            borderTop: '1px solid var(--border)',
                            fontSize: 13.5,
                            lineHeight: 1.7,
                          }}
                        >
                          {hd.answers.responses && hd.answers.responses.length > 0 ? (
                            hd.answers.responses.map((resp, idx) => (
                              <div key={resp.questionId || idx}>
                                {idx + 1}. {resp.questionText}:{' '}
                                <strong style={{ color: resp.answer ? '#C62828' : undefined }}>
                                  {resp.answer ? 'כן ⚠️' : 'לא'}
                                </strong>
                              </div>
                            ))
                          ) : (
                            <>
                              <div>
                                מגבלה רפואית: <strong>{hd.answers.medicalCondition ? 'כן ⚠️' : 'לא'}</strong>
                              </div>
                              <div>
                                תרופות קבועות: <strong>{hd.answers.regularMedication ? 'כן ⚠️' : 'לא'}</strong>
                              </div>
                              <div>
                                כאב בחזה / סחרחורת:{' '}
                                <strong>{hd.answers.chestPainOrDizziness ? 'כן ⚠️' : 'לא'}</strong>
                              </div>
                            </>
                          )}
                          {hd.answers.notes ? (
                            <div
                              style={{
                                marginTop: 8,
                                padding: 10,
                                borderRadius: 10,
                                background: 'rgba(198,40,40,0.08)',
                              }}
                            >
                              <strong>הערות המתאמן:</strong> {hd.answers.notes}
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  );
                })
            )}
          </>
        ) : null}

        {/* TAB 6: REPORTS */}
        {isAdmin && activeTab === 'reports' ? <ReportsTab /> : null}

        {/* TAB 7: AUTOMATIONS & SETTINGS (Screen 13 + Club Settings + Audit Log) */}
        {isAdmin && activeTab === 'settings' ? (
          <>
            <div className="wt-sec">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Globe size={16} color="#E4705A" />
                חיבור Google Sheets, דפי נחיתה באתר והתראות Push
              </span>
            </div>
            <div className="wt-card">
              <div className="wt-meta" style={{ marginTop: 0, marginBottom: 10 }}>
                כל רישום לאירוע (מהאפליקציה או מכל טופס בדף נחיתה באתר החדש) פותח אוטומטית{' '}
                <strong>גיליון (Tab) חדש ב-Google Sheets בדיוק עם שם האירוע</strong>, מסדר את כל
                הנרשמים בעמודות, ושולח לך התראת מייל (Push) מידית.
              </div>

              <label className="wt-label" htmlFor="cms-gs-webhook">
                כתובת Google Sheets Webhook (מ-Google Apps Script)
              </label>
              <input
                id="cms-gs-webhook"
                type="url"
                dir="ltr"
                className="wt-input"
                placeholder="https://script.google.com/macros/s/.../exec"
                value={googleSheetsWebhookUrl}
                onChange={(e) => setGoogleSheetsWebhookUrl(e.target.value)}
              />

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button
                  type="button"
                  className="wt-btn wt-btn--sm"
                  onClick={() =>
                    updateSettings({
                      texts: {
                        googleSheetsWebhookUrl: googleSheetsWebhookUrl.trim(),
                        adminAlertEmail: adminAlertEmail.trim() || 'wetrail.club@gmail.com',
                      },
                    })
                  }
                >
                  שמירת חיבור Google Sheets
                </button>
                <button
                  type="button"
                  className="wt-btn wt-btn--outline wt-btn--sm"
                  disabled={isTestingSheets}
                  onClick={async () => {
                    setIsTestingSheets(true);
                    const res = await syncEventRegistrationWebhook({
                      eventName: webhookEventName.trim() || 'בדיקת חיבור WeTrail',
                      eventDate: new Date().toLocaleDateString('he-IL'),
                      source: 'בדיקה מפאנל הניהול',
                      firstName: 'דנה',
                      lastName: 'ישראלי (בדיקה)',
                      phone: '052-0000000',
                      email: 'test@wetrail.co.il',
                      nationalId: '012345678',
                      address: 'שביל ההר 1',
                      city: 'חיפה',
                      gender: 'נקבה',
                      birthDate: '1990-01-01',
                      shirtSize: 'M',
                      entryType: 'רישום בדיקה',
                      notes: 'נשלח לבדיקת פתיחת גיליון חדש ועמודות',
                      googleSheetsWebhookUrl: googleSheetsWebhookUrl.trim(),
                      toEmail: adminAlertEmail.trim() || 'wetrail.club@gmail.com',
                      isTest: true,
                    });
                    setIsTestingSheets(false);
                    if (res.ok && res.sheetsOk && res.emailOk) {
                      showToast('הצלחה מלאה! נפתח גיליון ב-Google Sheets וגם נשלח מייל התראה!');
                    } else if (res.ok && res.sheetsOk && !res.emailOk) {
                      showToast(
                        `הגיליון נוצר ב-Google Sheets ✓ · אבל המייל לא נשלח: ${res.emailError || 'בדקי את BREVO_API_KEY ב-Vercel'}`
                      );
                    } else if (res.ok && res.emailOk && !googleSheetsWebhookUrl.trim()) {
                      showToast('המייל נשלח ✓ · כדי לשמור גם בגיליון הדביקי למעלה את כתובת ה-Google Sheets Webhook.');
                    } else {
                      showToast(res.emailError || res.error || 'בדקי את כתובת ה-Webhook והמפתח ב-Vercel');
                    }
                  }}
                >
                  {isTestingSheets ? 'שולח בדיקה...' : '📊 שליחת רישום בדיקה לגיליון + מייל'}
                </button>
                <button
                  type="button"
                  className="wt-btn wt-btn--outline wt-btn--sm"
                  onClick={async () => {
                    if (typeof Notification === 'undefined') {
                      showToast('הדפדפן הזה אינו תומך בהתראות Push — באייפון יש להוסיף קודם למסך הבית');
                      return;
                    }
                    const perm = await Notification.requestPermission();
                    setPushStatus(perm);
                    if (perm === 'granted') {
                      new Notification('WeTrail · התראות Push פעילות! 🏃‍♂️', {
                        body: 'תקבלי התראה על רישומים והצהרות בריאות חדשות.',
                        icon: '/icons/wetrail-icon.svg',
                      });
                      showToast('התראות Push הופעלו במכשיר זה!');
                    } else {
                      showToast('ההרשאה להתראות נחסמה בהגדרות הדפדפן');
                    }
                  }}
                >
                  <Bell size={14} />
                  {pushStatus === 'granted' ? 'התראות Push פעילות ✓' : 'הפעלת התראות Push למכשיר'}
                </button>
              </div>

              <div
                style={{
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--wt-surface-subtle)',
                  border: '1px solid var(--wt-border)',
                  fontSize: 12.5,
                  lineHeight: 1.6,
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: 6 }}>
                  מחולל כתובת Webhook לטופס רישום באתר החדש / דף נחיתה (לפי שם האירוע):
                </div>
                <input
                  className="wt-input"
                  style={{ marginBottom: 8 }}
                  placeholder="הקלידי את שם האירוע (למשל: מסע כרמל אביב 2027)..."
                  value={webhookEventName}
                  onChange={(e) => setWebhookEventName(e.target.value)}
                />
                {(() => {
                  const builtUrl = webhookEventName.trim()
                    ? `https://we-trail-app.vercel.app/api/event-registration?event=${encodeURIComponent(
                        webhookEventName.trim()
                      )}`
                    : 'https://we-trail-app.vercel.app/api/event-registration';
                  return (
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <code dir="ltr" style={{ fontSize: 11.5, wordBreak: 'break-all', flex: 1 }}>
                        {builtUrl}
                      </code>
                      <button
                        type="button"
                        className="wt-btn wt-btn--outline wt-btn--sm"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(builtUrl);
                            showToast('כתובת ה-Webhook לאירוע הועתקה!');
                          } catch {
                            showToast('העתיקי את הכתובת מהתיבה');
                          }
                        }}
                      >
                        <Copy size={13} /> העתקה
                      </button>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="wt-sec">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <HeartPulse size={16} color="#E4705A" />
                עריכת שאלות הצהרת בריאות והתראות מנהלת
              </span>
            </div>
            <div className="wt-card">
              <div className="wt-meta" style={{ marginTop: 0, marginBottom: 12 }}>
                כאן ניתן להוסיף, לערוך או להסיר שאלות שיופיעו לכל מתאמן בהצהרת הבריאות השנתית
                (כל שאלה היא מסוג כן / לא, וסימון "כן" מקפיץ אוטומטית דגל אדום למנהלת בלבד).
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {healthQuestions.map((q, idx) => (
                  <div key={q.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: 13, minWidth: 22 }}>{idx + 1}.</span>
                    <input
                      className="wt-input"
                      style={{ flex: 1, margin: 0 }}
                      placeholder="הקלידי שאלה להצהרת הבריאות..."
                      value={q.text}
                      onChange={(e) =>
                        setHealthQuestions((prev) =>
                          prev.map((item) =>
                            item.id === q.id ? { ...item, text: e.target.value } : item
                          )
                        )
                      }
                    />
                    {healthQuestions.length > 1 ? (
                      <button
                        type="button"
                        className="wt-btn wt-btn--danger wt-btn--sm"
                        title="מחיקת שאלה"
                        onClick={() =>
                          setHealthQuestions((prev) => prev.filter((item) => item.id !== q.id))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="wt-btn wt-btn--outline wt-btn--sm"
                style={{ marginTop: 10 }}
                onClick={() =>
                  setHealthQuestions((prev) => [
                    ...prev,
                    { id: `hq-${Date.now()}`, text: '' },
                  ])
                }
              >
                <Plus size={14} /> הוספת שאלה חדשה
              </button>

              <label className="wt-label" htmlFor="cms-hd-consent" style={{ marginTop: 14 }}>
                נוסח ההצהרה הסופי (שליד תיבת האישור)
              </label>
              <textarea
                id="cms-hd-consent"
                className="wt-textarea"
                style={{ minHeight: 68 }}
                value={healthConsentText}
                onChange={(e) => setHealthConsentText(e.target.value)}
              />

              <label className="wt-label" htmlFor="cms-alert-email">
                כתובת מייל לקבלת התראות על הצהרות בריאות והרשמות חדשות
              </label>
              <input
                id="cms-alert-email"
                type="email"
                dir="ltr"
                className="wt-input"
                placeholder="wetrail.club@gmail.com"
                value={adminAlertEmail}
                onChange={(e) => setAdminAlertEmail(e.target.value)}
              />

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                <button
                  type="button"
                  className="wt-btn wt-btn--sm"
                  onClick={() => {
                    const cleanQuestions = healthQuestions
                      .map((q) => ({ ...q, text: q.text.trim() }))
                      .filter((q) => q.text.length > 0);
                    if (cleanQuestions.length === 0) {
                      showToast('חובה להשאיר לפחות שאלה אחת בהצהרת הבריאות');
                      return;
                    }
                    setHealthQuestions(cleanQuestions);
                    updateSettings({
                      texts: {
                        healthQuestions: cleanQuestions,
                        healthConsentText: healthConsentText.trim(),
                        adminAlertEmail: adminAlertEmail.trim() || 'wetrail.club@gmail.com',
                      },
                    });
                  }}
                >
                  שמירת שאלות הצהרת בריאות והתראות
                </button>
                <button
                  type="button"
                  className="wt-btn wt-btn--outline wt-btn--sm"
                  disabled={isTestingAlertEmail}
                  onClick={async () => {
                    setIsTestingAlertEmail(true);
                    const target = adminAlertEmail.trim() || 'wetrail.club@gmail.com';
                    const res = await sendTestAdminAlertEmail(target);
                    setIsTestingAlertEmail(false);
                    if (res.ok) {
                      showToast(`מייל בדיקה נשלח בהצלחה אל ${target}!`);
                    } else {
                      showToast(res.error || 'שליחת מייל הבדיקה נכשלה');
                    }
                  }}
                >
                  {isTestingAlertEmail ? 'שולח מייל בדיקה...' : '📧 שליחת מייל בדיקה עכשיו'}
                </button>
              </div>
            </div>

            <div className="wt-sec">הודעות אוטומטיות</div>
            <div className="wt-admin-cols">
              {state.automations.map((aut) => (
                <div key={aut.id} className="wt-card">
                  <label className="wt-check-row" style={{ justifyContent: 'space-between', cursor: 'pointer' }}>
                    <div>
                      <div className="wt-title" style={{ fontSize: 15 }}>
                        {aut.name}
                      </div>
                      <div className="wt-meta">{aut.description}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={aut.active}
                      onChange={() => toggleAutomation(aut.id)}
                    />
                  </label>
                </div>
              ))}
            </div>

            <div className="wt-sec">עריכת מלל וטקסטים בעמודי האפליקציה</div>
            <div className="wt-card">
              <div className="wt-meta" style={{ marginTop: 0, marginBottom: 10 }}>
                כאן ניתן לעדכן בכל רגע את המלל שמופיע למתאמנים בדף הבית, בעמוד ההתחברות, בעמוד
                המידע הכללי ובעמוד המנויים — בלי לגעת בקוד.
              </div>

              <label className="wt-label" htmlFor="cms-home">
                הודעת פתיחה / באנר בדף הבית (מעל לוח האימונים — השאירי ריק להסתרה)
              </label>
              <textarea
                id="cms-home"
                className="wt-textarea"
                style={{ minHeight: 68 }}
                placeholder="למשל: ברוכים הבאים לעונת החורף של WeTrail! ההרשמה לשישיטרייל פתוחה 🏃‍♂️"
                value={homeWelcomeBanner}
                onChange={(e) => setHomeWelcomeBanner(e.target.value)}
              />

              <label className="wt-label" htmlFor="cms-about">
                עמוד "מידע כללי" · על מועדון WeTrail
              </label>
              <textarea
                id="cms-about"
                className="wt-textarea"
                value={clubAbout}
                onChange={(e) => setClubAbout(e.target.value)}
              />

              <label className="wt-label" htmlFor="cms-shishi">
                עמוד "מידע כללי" · הסבר על שישיטרייל ואירועי פרימיום
              </label>
              <textarea
                id="cms-shishi"
                className="wt-textarea"
                value={infoShishitrailGuide}
                onChange={(e) => setInfoShishitrailGuide(e.target.value)}
              />

              <label className="wt-label" htmlFor="cms-plans">
                עמוד "מנויים" · כותרת מעל המסלולים
              </label>
              <input
                id="cms-plans"
                className="wt-input"
                value={plansHeaderText}
                onChange={(e) => setPlansHeaderText(e.target.value)}
              />

              <div className="wt-grid-2">
                <div>
                  <label className="wt-label" htmlFor="cms-login-t">
                    עמוד התחברות · כותרת
                  </label>
                  <input
                    id="cms-login-t"
                    className="wt-input"
                    value={loginTitle}
                    onChange={(e) => setLoginTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="wt-label" htmlFor="cms-login-s">
                    עמוד התחברות · טקסט הסבר
                  </label>
                  <input
                    id="cms-login-s"
                    className="wt-input"
                    value={loginSubtitle}
                    onChange={(e) => setLoginSubtitle(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="button"
                className="wt-btn wt-btn--sm"
                style={{ marginTop: 14 }}
                onClick={() =>
                  updateSettings({
                    clubAbout: clubAbout.trim(),
                    texts: {
                      loginTitle: loginTitle.trim(),
                      loginSubtitle: loginSubtitle.trim(),
                      homeWelcomeBanner: homeWelcomeBanner.trim(),
                      infoShishitrailGuide: infoShishitrailGuide.trim(),
                      plansHeaderText: plansHeaderText.trim(),
                    },
                  })
                }
              >
                שמירת טקסטים באפליקציה
              </button>
            </div>

            <div className="wt-sec">הגדרות מועדון וסנכרון אתר WeTrail</div>
            <div className="wt-card">
              <div className="wt-grid-2">
                <div>
                  <label className="wt-label" htmlFor="set-cutoff">
                    שעות מינימום לביטול ללא פגיעה במכסה
                  </label>
                  <input
                    id="set-cutoff"
                    type="number"
                    min={1}
                    max={72}
                    className="wt-input"
                    value={clubCutoff}
                    onChange={(e) => setClubCutoff(e.target.value)}
                  />
                </div>
                <div>
                  <label className="wt-label" htmlFor="set-wp">
                    כתובת אתר WeTrail (לשיתוף ודפי נחיתה)
                  </label>
                  <input
                    id="set-wp"
                    className="wt-input"
                    dir="ltr"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                  />
                </div>
              </div>

              <label className="wt-check-row" style={{ marginTop: 14, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={state.settings.showAttendeeNames}
                  onChange={(e) => updateSettings({ showAttendeeNames: e.target.checked })}
                />
                <span>להציג למתאמנים שמות נרשמים (ברירת מחדל: כבוי — מספר בלבד)</span>
              </label>

              <button
                type="button"
                className="wt-btn wt-btn--sm"
                style={{ marginTop: 14 }}
                onClick={() =>
                  updateSettings({
                    cancelCutoffHours: Math.max(1, Number(clubCutoff) || 12),
                    websiteUrl: websiteUrl.trim() || 'https://wetrail.co.il',
                  })
                }
              >
                שמירת הגדרות
              </button>
            </div>

            <div className="wt-sec">יומן תיעוד ואבטחה (Audit Log)</div>
            {state.auditLog.slice(0, 8).map((log) => (
              <div key={log.id} className="wt-card" style={{ padding: 12, marginBottom: 8 }}>
                <div className="wt-row">
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{log.action}</span>
                  <span className="wt-meta" style={{ margin: 0 }}>
                    {new Date(log.at).toLocaleString('he-IL')}
                  </span>
                </div>
                <div className="wt-meta">
                  בוצע ע״י: {log.actorName} · ישות: {log.entity}
                </div>
              </div>
            ))}
          </>
        ) : null}
      </main>

      {/* Bottom Quick Nav for Mobile Admin */}
      {isAdmin ? (
        <nav className="wt-bottom-nav wt-bottom-nav--admin" aria-label="ניווט מהיר ניהול">
          <button
            type="button"
            className={`wt-nav-item ${activeTab === 'classes' ? 'active' : ''}`}
            onClick={() => setActiveTab('classes')}
          >
            <Calendar size={19} /> אימונים
          </button>
          <button
            type="button"
            className={`wt-nav-item ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            <ClipboardCheck size={19} /> נוכחות
          </button>
          <button
            type="button"
            className={`wt-nav-item ${activeTab === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveTab('payments')}
          >
            <CreditCard size={19} /> UPay
          </button>
          <button
            type="button"
            className={`wt-nav-item ${activeTab === 'members' ? 'active' : ''}`}
            onClick={() => setActiveTab('members')}
          >
            <Users size={19} /> מתאמנים
          </button>
          <button
            type="button"
            className={`wt-nav-item ${activeTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setActiveTab('tasks')}
            style={{ position: 'relative' }}
          >
            <ListTodo size={19} /> משימות{openTasksCount > 0 ? ` (${openTasksCount})` : ''}
          </button>
          <button
            type="button"
            className={`wt-nav-item ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            <BarChart3 size={19} /> דוחות
          </button>
          <button
            type="button"
            className={`wt-nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Bell size={19} /> הגדרות
          </button>
        </nav>
      ) : null}

      {/* Create / Edit / Duplicate Event Modal */}
      {editingClass !== undefined ? (
        <EventEditorModal
          initialClass={editingClass}
          seriesOccurrences={editingSeries}
          onClose={() => {
            setEditingClass(undefined);
            setEditingSeries(undefined);
          }}
        />
      ) : null}

      {/* Cancel / Permanently Delete Entire Recurring Series Confirmation Modal */}
      {cancelConfirmSeries ? (
        <div className="wt-modal-backdrop" onClick={() => setCancelConfirmSeries(null)}>
          <div className="wt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wt-title" style={{ fontSize: 20 }}>
              מחיקה או ביטול של כל הסדרה המחזורית
            </div>
            <p className="wt-meta" style={{ fontSize: 14, marginTop: 10 }}>
              נבחרו <strong>{cancelConfirmSeries.length} מופעים קרובים</strong> של{' '}
              <strong>{cancelConfirmSeries[0]?.title}</strong>.
              <br />
              תוכלי למחוק אותם לצמיתות מהתצוגה וממסד הנתונים (מומלץ לניקוי), או לסמן כמבוטלים עם
              זיכוי לנרשמים.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="wt-btn wt-btn--danger"
                onClick={() => {
                  deleteClasses(cancelConfirmSeries.map((occ) => occ.id));
                  setCancelConfirmSeries(null);
                }}
              >
                <Trash2 size={14} /> מחיקה לצמיתות מהתצוגה ({cancelConfirmSeries.length})
              </button>
              <button
                type="button"
                className="wt-btn wt-btn--outline"
                onClick={() => {
                  cancelConfirmSeries.forEach((occ) => cancelClassByClub(occ.id));
                  setCancelConfirmSeries(null);
                }}
              >
                ביטול בלבד (זיכוי נרשמים)
              </button>
              <button
                type="button"
                className="wt-btn wt-btn--outline"
                onClick={() => setCancelConfirmSeries(null)}
              >
                חזרה
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Create / Edit Subscription Plan or Product Modal */}
      {editingPlan !== undefined ? (
        <PlanEditorModal
          initialPlan={editingPlan}
          onClose={() => setEditingPlan(undefined)}
        />
      ) : null}

      {/* Cancel Class by Admin Confirmation Modal (Missing Screen from Spec Section 4) */}
      {cancelConfirmClass ? (
        <div className="wt-modal-backdrop" onClick={() => setCancelConfirmClass(null)}>
          <div className="wt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wt-title" style={{ fontSize: 20 }}>
              ביטול אימון על ידי המועדון
            </div>
            <p className="wt-meta" style={{ fontSize: 14, marginTop: 10 }}>
              האם לבטל את <strong>{cancelConfirmClass.title}</strong> (
              {formatDateFull(cancelConfirmClass.startsAt)} ·{' '}
              {formatTime(cancelConfirmClass.startsAt)})?
              <br />
              כל הנרשמים יקבלו אוטומטית החזר מלא של מכסה / ניקוב / מתנת שישיטרייל, ותישלח להם
              הודעת ביטול.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="wt-btn wt-btn--danger"
                onClick={() => {
                  deleteClasses([cancelConfirmClass.id]);
                  setCancelConfirmClass(null);
                }}
              >
                <Trash2 size={14} /> מחיקה לצמיתות
              </button>
              <button
                type="button"
                className="wt-btn wt-btn--outline"
                onClick={() => {
                  cancelClassByClub(cancelConfirmClass.id);
                  setCancelConfirmClass(null);
                }}
              >
                ביטול בלבד (זיכוי נרשמים)
              </button>
              <button
                type="button"
                className="wt-btn wt-btn--outline"
                onClick={() => setCancelConfirmClass(null)}
              >
                חזרה
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
