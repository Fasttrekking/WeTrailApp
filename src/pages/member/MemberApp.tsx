import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Compass,
  CreditCard,
  Gift,
  HeartPulse,
  Info,
  Lock,
  LogOut,
  MapPin,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { DEFAULT_EVENT_TYPES } from '../../types/wetrail';
import {
  getMemberActiveSubscription,
  getMemberShishiTrailGifts,
  getSafeClassForViewer,
  hasAnyVerifiedClubAccess,
  isHealthDeclarationValid,
} from '../../services/wetrailEngine';
import {
  formatDateFull,
  formatDateShort,
  formatTime,
  getClassKindLabel,
  HEB_DAYS_SHORT,
  HEB_MONTHS_SHORT,
  isMultiDay,
} from '../../utils/formatters';
import { ClassDetailModal } from './ClassDetailModal';
import { MySubscriptionTab } from './MySubscriptionTab';
import { HealthDeclarationScreen } from './HealthDeclarationScreen';
import { UpayCheckoutModal, type UpayCheckoutRequest } from '../../components/UpayCheckoutModal';

type MemberTab = 'schedule' | 'events' | 'plans' | 'my' | 'info';

interface Props {
  onSwitchToAdmin?: () => void;
}

export const MemberApp: React.FC<Props> = ({ onSwitchToAdmin }) => {
  const { state, currentUser, logout } = useWeTrail();
  const [activeTab, setActiveTab] = useState<MemberTab>('info');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(state.plans[0]?.id ?? '');
  const [memberTypeFilter, setMemberTypeFilter] = useState<string>('all');
  const [upayRequest, setUpayRequest] = useState<UpayCheckoutRequest | null>(null);
  const [showHealthModal, setShowHealthModal] = useState<boolean>(false);

  const daysStrip = useMemo(() => {
    const arr: { date: Date; key: string; dayShort: string; dayNum: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + i);
      arr.push({
        date: d,
        key: d.toDateString(),
        dayShort: HEB_DAYS_SHORT[d.getDay()],
        dayNum: d.getDate(),
      });
    }
    return arr;
  }, []);

  if (!currentUser) return null;

  const healthValid = isHealthDeclarationValid(state, currentUser.id);
  const hasVerifiedAccess = hasAnyVerifiedClubAccess(state, currentUser);
  const { plan: activePlan } = getMemberActiveSubscription(state, currentUser.id);
  const shishiGifts = getMemberShishiTrailGifts(state, currentUser.id);
  const shishiTotal = shishiGifts.reduce((sum, g) => sum + g.remainingCount, 0);

  if (showHealthModal) {
    return (
      <HealthDeclarationScreen
        isRenewal={Boolean(state.healthDeclarations.some((h) => h.memberId === currentUser.id))}
        onComplete={() => setShowHealthModal(false)}
        onSkip={() => setShowHealthModal(false)}
      />
    );
  }

  const nowMs = Date.now();
  const visibleClasses = state.classes
    .filter(
      (c) =>
        c.publishToApp &&
        c.status === 'scheduled' &&
        new Date(c.endsAt).getTime() >= nowMs
    )
    .map((c) => getSafeClassForViewer(state, currentUser, c))
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

  const featuredEvent = visibleClasses.find((c) => c.kind === 'premium_event' && c.featured);

  const allEventTypes = [
    ...DEFAULT_EVENT_TYPES,
    ...(state.settings.texts?.customEventTypes || []).filter(
      (ct) => !DEFAULT_EVENT_TYPES.some((d) => d.slug === ct.slug)
    ),
  ];
  const getTypeSlug = (c: { kind: string; eventTypeSlug?: string }) =>
    c.eventTypeSlug || (c.kind === 'premium_event' ? 'other_events' : c.kind);

  const selectedDay = daysStrip[selectedDayIndex];
  const dayClasses = visibleClasses.filter(
    (c) =>
      new Date(c.startsAt).toDateString() === selectedDay.key &&
      (memberTypeFilter === 'all' || getTypeSlug(c) === memberTypeFilter)
  );
  const specialAndShishi = visibleClasses.filter(
    (c) =>
      (c.kind === 'shishitrail' || c.kind === 'premium_event' || getTypeSlug(c) !== 'regular') &&
      (memberTypeFilter === 'all' || getTypeSlug(c) === memberTypeFilter)
  );
  const selectedClass = selectedClassId
    ? visibleClasses.find((c) => c.id === selectedClassId) ?? null
    : null;
  const selectedPlan = state.plans.find((p) => p.id === selectedPlanId) ?? state.plans[0];

  return (
    <div className="wt-shell">
      {/* Dark Header (Screens 16-18) */}
      <header className="wt-header">
        <div className="wt-header-top">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="wt-header-actions">
              {currentUser.role !== 'member' && onSwitchToAdmin ? (
                <button type="button" className="wt-icon-btn" onClick={onSwitchToAdmin}>
                  <Shield size={14} />
                  {currentUser.role === 'admin' ? 'ניהול' : 'מאמן'}
                </button>
              ) : null}
              <button
                type="button"
                className="wt-icon-btn"
                onClick={logout}
                title="התנתקות"
                aria-label="התנתקות"
              >
                <LogOut size={14} />
              </button>
            </div>
            <div className="wt-header-sub">
              שלום {currentUser.name}
              {activePlan
                ? ` · ${activePlan.name}`
                : shishiTotal > 0
                  ? ` · ${shishiTotal} מתנות שישיטרייל`
                  : ' · ללא מנוי מאושר'}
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

        {/* Top Tabs matching Screen 17 */}
        <nav className="wt-tabs" aria-label="תפריט ראשי">
          {[
            { id: 'info' as const, label: 'מידע כללי' },
            { id: 'schedule' as const, label: 'לוח אימונים' },
            { id: 'events' as const, label: 'שישיטרייל ואירועים' },
            { id: 'plans' as const, label: 'מנויים' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              className={`wt-tab ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Day Strip inside Dark Header (Screens 16-17) */}
        {activeTab === 'schedule' ? (
          <div className="wt-days" role="tablist" aria-label="בחירת יום">
            {daysStrip.map((d, idx) => {
              const hasClasses = visibleClasses.some(
                (c) => new Date(c.startsAt).toDateString() === d.key
              );
              return (
                <button
                  key={d.key}
                  type="button"
                  className={`wt-day ${idx === selectedDayIndex ? 'active' : ''}`}
                  onClick={() => setSelectedDayIndex(idx)}
                >
                  <span>{d.dayShort}</span>
                  <strong>{d.dayNum}</strong>
                  {hasClasses ? (
                    <span
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: 999,
                        background: idx === selectedDayIndex ? '#110840' : '#E4705A',
                      }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </header>

      <main className="wt-main">
        {/* Live Entitlement Lock Banner for verified-OTP users without active UPay payment */}
        {!hasVerifiedAccess && activeTab !== 'plans' ? (
          <div className="wt-card wt-card--locked" style={{ marginTop: 14 }}>
            <div className="wt-row">
              <span style={{ fontWeight: 800, fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Lock size={15} color="#E4705A" />
                מיקומים, Waze וקובצי GPX נעולים
              </span>
              <span className="wt-chip wt-chip--warn">נדרש תשלום UPay</span>
            </div>
            <div className="wt-meta">
              זוהית בהצלחה, אך אין לך כרגע מנוי פעיל או מתנות שישיטרייל בתוקף. השלם תשלום ב-UPay
              והגישה המלאה תיפתח אוטומטית.
            </div>
            <button
              type="button"
              className="wt-btn wt-btn--sm"
              style={{ marginTop: 10 }}
              onClick={() => setActiveTab('plans')}
            >
              לבחירת מסלול / אירוע פרימיום
            </button>
          </div>
        ) : null}

        {/* Health Declaration Renewal Alert */}
        {currentUser.role === 'member' && !healthValid ? (
          <div className="wt-card" style={{ marginTop: 12, borderColor: '#b42318' }}>
            <div className="wt-row">
              <span style={{ fontWeight: 800, fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <HeartPulse size={16} color="#b42318" />
                נדרש מילוי / חידוש הצהרת בריאות
              </span>
              <button
                type="button"
                className="wt-btn wt-btn--sm"
                onClick={() => setShowHealthModal(true)}
              >
                מלא עכשיו
              </button>
            </div>
          </div>
        ) : null}

        {/* TAB 1: SCHEDULE (Screens 16 & 17) */}
        {activeTab === 'schedule' ? (
          <>
            {/* Optional customizable Home Welcome Banner (edited by Admin in Settings) */}
            {state.settings.texts?.homeWelcomeBanner?.trim() ? (
              <div
                className="wt-card"
                style={{
                  marginTop: 14,
                  background: 'var(--wt-coral-soft)',
                  borderColor: 'var(--wt-coral)',
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                  {state.settings.texts.homeWelcomeBanner}
                </div>
              </div>
            ) : null}

            {/* Featured Premium Event Hero Card (Screen 17) */}
            {featuredEvent ? (
              <div
                className="wt-card wt-card--navy wt-card--clickable"
                style={{ marginTop: 14 }}
                onClick={() => setSelectedClassId(featuredEvent.id)}
              >
                {featuredEvent.coverImageUrl ? (
                  <img
                    src={featuredEvent.coverImageUrl}
                    alt={featuredEvent.title}
                    className="wt-cover"
                    style={{ height: 155, marginBottom: 12 }}
                  />
                ) : null}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="wt-chip wt-chip--coral">
                    <Sparkles size={12} /> אירוע פרימיום מיוחד
                  </span>
                  {featuredEvent.grantsShishitrailCount > 0 ? (
                    <span className="wt-chip" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
                      🎁 כולל {featuredEvent.grantsShishitrailCount} שישיטרייל במתנה
                    </span>
                  ) : null}
                </div>
                <div className="wt-title" style={{ fontSize: 21, marginTop: 10 }}>
                  {featuredEvent.title}
                </div>
                <div className="wt-meta">
                  {isMultiDay(featuredEvent.startsAt, featuredEvent.endsAt)
                    ? `${formatDateShort(featuredEvent.startsAt)} – ${formatDateShort(featuredEvent.endsAt)} · רב-יומי`
                    : `${formatDateFull(featuredEvent.startsAt)} · ${formatTime(featuredEvent.startsAt)}`}
                  {featuredEvent.meetingPoint ? ` · ${featuredEvent.meetingPoint}` : ' · מיקום נפתח לרוכשים'}
                </div>
                <button type="button" className="wt-btn" style={{ marginTop: 14, minHeight: 46 }}>
                  לפרטים והרשמה
                </button>
              </div>
            ) : null}

            <div className="wt-pills" style={{ marginTop: 12, marginBottom: 6 }}>
              <button
                type="button"
                className={`wt-pill ${memberTypeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setMemberTypeFilter('all')}
              >
                הכול
              </button>
              {allEventTypes.map((et) => (
                <button
                  key={et.slug}
                  type="button"
                  className={`wt-pill ${memberTypeFilter === et.slug ? 'active' : ''}`}
                  onClick={() => setMemberTypeFilter(et.slug)}
                >
                  {et.label}
                </button>
              ))}
            </div>

            <div className="wt-sec">
              <span>{formatDateFull(selectedDay.date.toISOString())}</span>
              <span>{dayClasses.length} אימונים</span>
            </div>

            {dayClasses.length === 0 ? (
              <div className="wt-card">
                <div className="wt-meta" style={{ margin: 0 }}>
                  אין אימונים מתוכננים ביום זה. בדקי את הימים הבאים או את לשונית{' '}
                  <strong>שישיטרייל ואירועים</strong>.
                </div>
              </div>
            ) : (
              dayClasses.map((cls) => {
                const isFull = cls.bookedCount >= cls.capacity;
                const isBooked = cls.userBooking?.status === 'booked';
                return (
                  <div
                    key={cls.id}
                    className="wt-card wt-card--clickable"
                    onClick={() => setSelectedClassId(cls.id)}
                  >
                    {cls.coverImageUrl ? (
                      <img
                        src={cls.coverImageUrl}
                        alt={cls.title}
                        className="wt-cover"
                        style={{ height: 135 }}
                      />
                    ) : null}
                    <div className="wt-row wt-row--baseline">
                      <span className="wt-title">{cls.title}</span>
                      <span className="wt-time">{formatTime(cls.startsAt)}</span>
                    </div>
                    <div className="wt-meta">
                      {cls.trainerName} ·{' '}
                      {cls.meetingPoint ? (
                        <>
                          <MapPin size={12} style={{ verticalAlign: 'middle' }} /> {cls.meetingPoint}
                        </>
                      ) : (
                        <span style={{ color: 'var(--wt-warn-text)', fontWeight: 700 }}>
                          <Lock size={11} style={{ verticalAlign: 'middle' }} /> מיקום ו-Waze נעולים
                        </span>
                      )}
                    </div>
                    <div className="wt-row" style={{ marginTop: 12 }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {isBooked ? (
                          <span className="wt-chip wt-chip--ok">רשום לאימון ✓</span>
                        ) : isFull ? (
                          <span className="wt-chip wt-chip--danger">מלא</span>
                        ) : !cls.isEntitled ? (
                          <span className="wt-chip wt-chip--warn">
                            <Lock size={11} /> נדרש מנוי/מתנה
                          </span>
                        ) : cls.kind === 'shishitrail' ? (
                          <span className="wt-chip wt-chip--coral">שישיטרייל</span>
                        ) : (
                          <span className="wt-chip">רישום עם מנוי</span>
                        )}
                      </div>
                      <span className="wt-meta" style={{ margin: 0 }}>
                        רשומים {cls.bookedCount}/{cls.capacity}
                      </span>
                    </div>
                  </div>
                );
              })
            )}

            {/* Quick peek of upcoming ShishiTrail right below */}
            <div className="wt-sec">
              <span>האימונים הקרובים השבוע</span>
            </div>
            {visibleClasses
              .filter((c) => c.kind !== 'premium_event')
              .slice(0, 3)
              .map((cls) => (
                <div
                  key={`up-${cls.id}`}
                  className="wt-card wt-card--clickable"
                  onClick={() => setSelectedClassId(cls.id)}
                >
                  {cls.coverImageUrl ? (
                    <img
                      src={cls.coverImageUrl}
                      alt={cls.title}
                      className="wt-cover"
                      style={{ height: 120 }}
                    />
                  ) : null}
                  <div className="wt-row">
                    <div>
                      <div className="wt-title" style={{ fontSize: 15 }}>
                        {cls.title}
                      </div>
                      <div className="wt-meta">
                        {formatDateFull(cls.startsAt)} · {formatTime(cls.startsAt)}
                      </div>
                    </div>
                    <span className={`wt-chip ${cls.kind === 'shishitrail' ? 'wt-chip--coral' : ''}`}>
                      {getClassKindLabel(cls.kind)}
                    </span>
                  </div>
                </div>
              ))}
          </>
        ) : null}

        {/* TAB 2: SHISHITRAIL & PREMIUM EVENTS (Screen 18) */}
        {activeTab === 'events' ? (
          <>
            {shishiTotal > 0 ? (
              <div className="wt-card wt-card--coral" style={{ marginTop: 14 }}>
                <div className="wt-row">
                  <span style={{ fontWeight: 900, fontSize: 16, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Gift size={18} />
                    יש לך {shishiTotal} מתנות שישיטרייל פעילות!
                  </span>
                </div>
                <div className="wt-meta" style={{ marginTop: 4 }}>
                  המיקומים, קישורי ה-Waze וקובצי ה-GPX של שישיטרייל פתוחים עבורך כאן באפליקציה.
                </div>
              </div>
            ) : null}

            <div className="wt-sec">שישיטרייל ואירועי פרימיום קרובים</div>
            {specialAndShishi.map((ev) => {
              const d = new Date(ev.startsAt);
              return (
                <div
                  key={ev.id}
                  className="wt-card wt-card--clickable"
                  onClick={() => setSelectedClassId(ev.id)}
                >
                  {ev.coverImageUrl ? (
                    <img src={ev.coverImageUrl} alt={ev.title} className="wt-cover" />
                  ) : null}
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                    <div className="wt-date-box">
                      <b>{String(d.getDate()).padStart(2, '0')}</b>
                      <span>{HEB_MONTHS_SHORT[d.getMonth()]}</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="wt-title" style={{ fontSize: 16 }}>
                        {ev.title}
                      </div>
                      <div className="wt-meta">
                        {formatTime(ev.startsAt)} ·{' '}
                        {ev.meetingPoint || 'מיקום, Waze ו-GPX נפתחים באפליקציה לזכאים'}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                        <span
                          className={`wt-chip ${
                            ev.kind === 'premium_event' ? 'wt-chip--coral' : 'wt-chip--info'
                          }`}
                        >
                          {ev.kind === 'premium_event'
                            ? ev.registrationMode === 'external'
                              ? 'הרשמה באתר'
                              : 'הרשמה כאן'
                            : 'שישיטרייל שבועי'}
                        </span>
                        {ev.grantsShishitrailCount > 0 ? (
                          <span className="wt-chip wt-chip--ok">
                            🎁 +{ev.grantsShishitrailCount} שישיטרייל במתנה
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        ) : null}

        {/* TAB 3: PLANS (Screen 3) */}
        {activeTab === 'plans' ? (
          <>
            <div className="wt-sec">
              {state.settings.texts?.plansHeaderText || 'בחרו מסלול הצטרפות (סליקה מאובטחת ב-UPay)'}
            </div>
            {state.plans
              .filter((p) => p.active)
              .map((plan) => {
                const isSelected = plan.id === selectedPlan?.id;
                return (
                  <div
                    key={plan.id}
                    className="wt-card wt-card--clickable"
                    style={{
                      borderColor: isSelected ? '#E4705A' : undefined,
                      borderWidth: isSelected ? 2 : 1,
                    }}
                    onClick={() => setSelectedPlanId(plan.id)}
                  >
                    <div className="wt-row">
                      <span className="wt-title">{plan.name}</span>
                      <span className="wt-time">₪{plan.price}</span>
                    </div>
                    <div className="wt-meta">{plan.description}</div>
                    {isSelected ? (
                      <div style={{ marginTop: 8 }}>
                        <span className="wt-chip wt-chip--coral">מסלול נבחר</span>
                      </div>
                    ) : null}
                  </div>
                );
              })}

            {selectedPlan ? (
              <div className="wt-card wt-card--navy" style={{ marginTop: 14 }}>
                <div style={{ fontWeight: 800, fontSize: 15 }}>
                  מסלול נבחר: {selectedPlan.name} · ₪{selectedPlan.price}
                </div>
                <div className="wt-meta" style={{ marginTop: 4 }}>
                  מיד עם קבלת אישור התשלום האוטומטי מ-UPay, המנוי מופעל ונפתחים כל המיקומים, ניווט
                  ה-Waze וקובצי ה-GPX.
                </div>
                <button
                  type="button"
                  className="wt-btn"
                  style={{ marginTop: 12 }}
                  onClick={() =>
                    setUpayRequest({
                      title: `מנוי ${selectedPlan.name}`,
                      amount: selectedPlan.price,
                      upayUrl: selectedPlan.upayPaymentUrl,
                      productCode: selectedPlan.upayProductCode,
                      planId: selectedPlan.id,
                    })
                  }
                >
                  מעבר לתשלום מאובטח ב-UPay
                </button>
              </div>
            ) : null}
          </>
        ) : null}

        {/* TAB 4: MY SUBSCRIPTION (Screen 4 + Cancel Subscription) */}
        {activeTab === 'my' ? (
          <MySubscriptionTab
            onGoToPlans={() => setActiveTab('plans')}
            onOpenHealthRenewal={() => setShowHealthModal(true)}
          />
        ) : null}

        {/* TAB 5: CLUB INFO */}
        {activeTab === 'info' ? (
          <>
            {(() => {
              const highlightedEvents = visibleClasses.filter((c) => c.featured);
              if (highlightedEvents.length === 0) return null;
              return (
                <>
                  <div className="wt-sec">⭐ אירועים מומלצים ומודגשים</div>
                  {highlightedEvents.map((ev) => (
                    <div
                      key={`info-feat-${ev.id}`}
                      className="wt-card wt-card--coral wt-card--clickable"
                      style={{
                        border: '2px solid #E4705A',
                        boxShadow: '0 8px 22px rgba(228, 112, 90, 0.28)',
                      }}
                      onClick={() => setSelectedClassId(ev.id)}
                    >
                      {ev.coverImageUrl ? (
                        <img
                          src={ev.coverImageUrl}
                          alt={ev.title}
                          className="wt-cover"
                          style={{ height: 130 }}
                        />
                      ) : null}
                      <div className="wt-row" style={{ marginBottom: 6 }}>
                        <span className="wt-chip wt-chip--navy">
                          ⭐ {getClassKindLabel(ev.kind)}
                        </span>
                        {ev.grantsShishitrailCount > 0 ? (
                          <span
                            className="wt-chip"
                            style={{ background: '#fff', color: '#110840', fontWeight: 800 }}
                          >
                            <Gift size={12} /> +{ev.grantsShishitrailCount} שישיטרייל
                          </span>
                        ) : null}
                      </div>
                      <div className="wt-title" style={{ fontSize: 19, color: '#110840' }}>
                        {ev.title}
                      </div>
                      <div
                        className="wt-meta"
                        style={{ color: '#2b1b5a', fontWeight: 600, marginTop: 4 }}
                      >
                        {formatDateFull(ev.startsAt)} · {formatTime(ev.startsAt)}
                      </div>
                      {ev.description ? (
                        <div
                          className="wt-meta"
                          style={{
                            color: '#1f1545',
                            marginTop: 6,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {ev.description}
                        </div>
                      ) : null}
                      <div
                        style={{
                          marginTop: 10,
                          fontSize: 13,
                          fontWeight: 900,
                          color: '#110840',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        לחצו לפתיחת האירוע וההרשמה ←
                      </div>
                    </div>
                  ))}
                </>
              );
            })()}

            <div className="wt-sec">על מועדון {state.settings.clubName}</div>
            <div className="wt-card">
              <div className="wt-title">{state.settings.clubTagline}</div>
              <p className="wt-meta" style={{ fontSize: 14 }}>
                {state.settings.clubAbout}
              </p>
            </div>
            <div className="wt-card">
              <div className="wt-title" style={{ fontSize: 15 }}>
                איך עובדת הזכאות לשישיטרייל ואירועי פרימיום?
              </div>
              <p className="wt-meta" style={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>
                {state.settings.texts?.infoShishitrailGuide ||
                  `רוכשי אירוע פרימיום בדף הנחיתה באתר או באפליקציה מקבלים אוטומטית מתנות שישיטרייל מיד עם אישור התשלום ב-UPay.`}
              </p>
              <p className="wt-meta" style={{ fontSize: 13, marginTop: 8 }}>
                • ביטול הרשמה לאימון רגיל או שישיטרייל ללא פגיעה במכסה: עד{' '}
                <strong>{state.settings.cancelCutoffHours} שעות</strong> לפני תחילת האימון.
              </p>
            </div>
          </>
        ) : null}
      </main>

      {/* Bottom Navigation */}
      <nav className="wt-bottom-nav" aria-label="ניווט תחתון">
        <button
          type="button"
          className={`wt-nav-item ${activeTab === 'info' ? 'active' : ''}`}
          onClick={() => setActiveTab('info')}
        >
          <Info size={20} />
          מידע כללי
        </button>
        <button
          type="button"
          className={`wt-nav-item ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          <Calendar size={20} />
          לוח אימונים
        </button>
        <button
          type="button"
          className={`wt-nav-item ${activeTab === 'events' ? 'active' : ''}`}
          onClick={() => setActiveTab('events')}
        >
          <Compass size={20} />
          אירועים
        </button>
        <button
          type="button"
          className={`wt-nav-item ${activeTab === 'plans' ? 'active' : ''}`}
          onClick={() => setActiveTab('plans')}
        >
          <CreditCard size={20} />
          מנויים
        </button>
        <button
          type="button"
          className={`wt-nav-item ${activeTab === 'my' ? 'active' : ''}`}
          onClick={() => setActiveTab('my')}
        >
          <User size={20} />
          המנוי שלי
        </button>
      </nav>

      {/* Modals */}
      <ClassDetailModal
        cls={selectedClass}
        onClose={() => setSelectedClassId(null)}
        onStartUpayCheckout={(req) => {
          setSelectedClassId(null);
          setUpayRequest(req);
        }}
        onGoToPlans={() => setActiveTab('plans')}
      />

      <UpayCheckoutModal request={upayRequest} onClose={() => setUpayRequest(null)} />
    </div>
  );
};
