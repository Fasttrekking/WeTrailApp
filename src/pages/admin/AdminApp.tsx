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
import type { ClassSession } from '../../types/wetrail';
import {
  buildWazeNavigationUrl,
  downloadGpxFile,
  formatDateFull,
  formatTime,
  generateWhatsAppPost,
  getClassKindLabel,
} from '../../utils/formatters';
import { EventEditorModal } from './EventEditorModal';
import { AttendanceTab } from './AttendanceTab';
import { MembersTab } from './MembersTab';
import { ReportsTab } from './ReportsTab';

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
    completeAdminTask,
    toggleAutomation,
    updateSettings,
    updatePlanUpayMapping,
    showToast,
  } = useWeTrail();

  const isAdmin = currentUser?.role === 'admin';
  const [activeTab, setActiveTab] = useState<AdminTab>(isAdmin ? 'classes' : 'attendance');
  const [adminClassesScope, setAdminClassesScope] = useState<'upcoming' | 'past'>('upcoming');
  const [editingClass, setEditingClass] = useState<ClassSession | null | undefined>(undefined);
  const [cancelConfirmClass, setCancelConfirmClass] = useState<ClassSession | null>(null);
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
                עתידיים בלבד
              </button>
              <button
                type="button"
                className={`wt-pill ${adminClassesScope === 'past' ? 'active' : ''}`}
                onClick={() => setAdminClassesScope('past')}
              >
                אירועי עבר (לשכפול)
              </button>
            </div>

            <div className="wt-admin-cols">
              {state.classes
                .filter((c) =>
                  adminClassesScope === 'upcoming'
                    ? new Date(c.endsAt).getTime() >= Date.now()
                    : new Date(c.endsAt).getTime() < Date.now()
                )
                .slice()
                .sort((a, b) =>
                  adminClassesScope === 'upcoming'
                    ? new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
                    : new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime()
                )
                .map((cls) => {
                  const booked = state.bookings.filter(
                    (b) => b.classId === cls.id && (b.status === 'booked' || b.status === 'attended')
                  ).length;
                  return (
                    <div key={cls.id} className="wt-card">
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
                        {formatDateFull(cls.startsAt)} · {cls.trainerName} · רשומים {booked}/{cls.capacity}
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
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
                          {cls.status === 'cancelled' ? 'בוטל ע״י המועדון' : getClassKindLabel(cls.kind)}
                        </span>
                        {cls.publishToApp ? (
                          <span className="wt-chip wt-chip--ok">
                            <Smartphone size={11} /> אפליקציה
                          </span>
                        ) : null}
                        {cls.publishToWebsite ? (
                          <span className="wt-chip wt-chip--ok">
                            <Globe size={11} /> אתר WP
                          </span>
                        ) : null}
                        {cls.gpxFiles.length > 0 ? (
                          <span className="wt-chip">{cls.gpxFiles.length} GPX</span>
                        ) : null}
                        {cls.grantsShishitrailCount > 0 ? (
                          <span className="wt-chip wt-chip--coral">
                            🎁 +{cls.grantsShishitrailCount} שישיטרייל
                          </span>
                        ) : null}
                      </div>

                      {/* Ilan's quick actions: Duplicate, Edit, Share WhatsApp, Cancel */}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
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
                          onClick={() => setEditingClass(cls)}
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
                            <Trash2 size={13} /> ביטול אימון
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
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
                        onClick={() => setActiveTab('attendance')}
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
        {activeTab === 'attendance' ? <AttendanceTab /> : null}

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

            <div className="wt-sec">מיפוי דפי תשלום UPay למסלולים (לסגירת מעגל אוטומטית)</div>
            <div className="wt-admin-cols">
              {state.plans.map((plan) => (
                <div key={plan.id} className="wt-card">
                  <div className="wt-row">
                    <span className="wt-title" style={{ fontSize: 16 }}>
                      {plan.name} (₪{plan.price})
                    </span>
                    <span className="wt-chip wt-chip--info" dir="ltr">
                      {plan.upayProductCode}
                    </span>
                  </div>
                  <label className="wt-label">קישור דף התשלום ב-UPay</label>
                  <input
                    className="wt-input"
                    dir="ltr"
                    defaultValue={plan.upayPaymentUrl}
                    onBlur={(e) =>
                      updatePlanUpayMapping(plan.id, e.target.value, plan.upayProductCode)
                    }
                  />
                </div>
              ))}
            </div>

            <div className="wt-sec">יומן אישורי תשלום מ-UPay ({state.payments.length})</div>
            {state.payments.map((p) => {
              const member = p.memberId ? state.members.find((m) => m.id === p.memberId) : undefined;
              return (
                <div key={p.id} className="wt-card">
                  <div className="wt-row">
                    <div>
                      <div className="wt-title" style={{ fontSize: 16 }}>
                        ₪{p.amount} · {p.productLabel}
                      </div>
                      <div className="wt-meta">
                        {member?.name ?? p.payerEmail} · מזהה {p.upayTxId}
                        {p.last4 ? ` · ****${p.last4}` : ''} ·{' '}
                        {new Date(p.receivedAt).toLocaleDateString('he-IL')}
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
                          : 'חריגה'}
                    </span>
                  </div>
                </div>
              );
            })}
          </>
        ) : null}

        {/* TAB 4: MEMBERS */}
        {isAdmin && activeTab === 'members' ? <MembersTab /> : null}

        {/* TAB 5: ADMIN TASKS (Missing Screen from Spec Section 4) */}
        {isAdmin && activeTab === 'tasks' ? (
          <>
            <div className="wt-sec">משימות והתראות מנהלת ({openTasksCount} פתוחות)</div>
            {state.adminTasks.map((task) => (
              <div key={task.id} className="wt-card">
                <div className="wt-row">
                  <div style={{ flex: 1 }}>
                    <div className="wt-title" style={{ fontSize: 16 }}>
                      {task.title}
                    </div>
                    {task.subtitle ? <div className="wt-meta">{task.subtitle}</div> : null}
                    {task.dueDate ? (
                      <div className="wt-meta">יעד לביצוע: {task.dueDate}</div>
                    ) : null}
                  </div>
                  {task.status === 'open' ? (
                    <button
                      type="button"
                      className="wt-btn wt-btn--sm"
                      onClick={() => completeAdminTask(task.id)}
                    >
                      <CheckCircle2 size={14} /> סמן כבוצע
                    </button>
                  ) : (
                    <span className="wt-chip wt-chip--ok">בוצע ✓</span>
                  )}
                </div>
              </div>
            ))}
          </>
        ) : null}

        {/* TAB 6: REPORTS */}
        {isAdmin && activeTab === 'reports' ? <ReportsTab /> : null}

        {/* TAB 7: AUTOMATIONS & SETTINGS (Screen 13 + Club Settings + Audit Log) */}
        {isAdmin && activeTab === 'settings' ? (
          <>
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

            <div className="wt-sec">הגדרות מועדון וסנכרון WordPress</div>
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
                    כתובת אתר WordPress (לשיתוף)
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
          >
            <ListTodo size={19} /> משימות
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

      {/* Create / Edit / Duplicate Modal */}
      {editingClass !== undefined ? (
        <EventEditorModal
          initialClass={editingClass}
          onClose={() => setEditingClass(undefined)}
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
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button
                type="button"
                className="wt-btn wt-btn--danger"
                onClick={() => {
                  cancelClassByClub(cancelConfirmClass.id);
                  setCancelConfirmClass(null);
                }}
              >
                אישור ביטול אימון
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
