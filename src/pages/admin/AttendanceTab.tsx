import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  Download,
  ExternalLink,
  HeartPulse,
  MapPin,
  MessageCircle,
  Navigation,
  Pencil,
  PhoneCall,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { getAttendeesForViewer, isHealthDeclarationValid } from '../../services/wetrailEngine';
import {
  buildWazeNavigationUrl,
  downloadGpxFile,
  formatDateFull,
  formatTime,
  getClassKindLabel,
  normalizeExternalUrl,
} from '../../utils/formatters';
import { DEFAULT_EVENT_TYPES, type ClassSession, type EntryType } from '../../types/wetrail';

const HEBREW_WEEKDAYS = ["א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"];
const HEBREW_MONTHS = [
  'ינואר',
  'פברואר',
  'מרץ',
  'אפריל',
  'מאי',
  'יוני',
  'יולי',
  'אוגוסט',
  'ספטמבר',
  'אוקטובר',
  'נובמבר',
  'דצמבר',
];

function toLocalDateKey(input: Date | string): string {
  const d = typeof input === 'string' ? new Date(input) : input;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

interface AttendanceTabProps {
  initialClassId?: string;
  onEditClass?: (cls: ClassSession) => void;
}

export const AttendanceTab: React.FC<AttendanceTabProps> = ({ initialClassId, onEditClass }) => {
  const { state, currentUser, toggleAttendance, addWalkInAttendee, showToast } = useWeTrail();

  const availableClasses = useMemo(() => {
    if (!currentUser) return [];
    return state.classes
      .filter((c) => {
        if (c.status === 'cancelled') return false;
        // Coach sees ONLY their own classes (supports multi-trainer ShishiTrail!)
        if (currentUser.role === 'trainer') {
          return (
            c.trainerId === currentUser.id ||
            Boolean(c.trainerIds?.includes(currentUser.id))
          );
        }
        return true;
      })
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  }, [state.classes, currentUser]);

  const classesByDate = useMemo(() => {
    const map: Record<string, ClassSession[]> = {};
    for (const c of availableClasses) {
      const k = toLocalDateKey(c.startsAt);
      if (!map[k]) map[k] = [];
      map[k].push(c);
    }
    return map;
  }, [availableClasses]);

  const todayKey = useMemo(() => toLocalDateKey(new Date()), []);
  const initialClassObj = useMemo(
    () => (initialClassId ? availableClasses.find((c) => c.id === initialClassId) : undefined),
    [initialClassId, availableClasses]
  );

  // Default to TODAY (or the specific class clicked from Coach tab)
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    initialClassObj ? toLocalDateKey(initialClassObj.startsAt) : todayKey
  );
  const [calendarMonth, setCalendarMonth] = useState<{ year: number; month: number }>(() => {
    const base = initialClassObj ? new Date(initialClassObj.startsAt) : new Date();
    return { year: base.getFullYear(), month: base.getMonth() };
  });
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [showClassDetails, setShowClassDetails] = useState(true);
  const [selectedClassId, setSelectedClassId] = useState<string>(() => {
    if (initialClassObj) return initialClassObj.id;
    return classesByDate[todayKey]?.[0]?.id ?? '';
  });

  // Sync if coach opened a specific class via initialClassId
  useEffect(() => {
    if (!initialClassObj) return;
    const d = new Date(initialClassObj.startsAt);
    setSelectedDateKey(toLocalDateKey(d));
    setCalendarMonth({ year: d.getFullYear(), month: d.getMonth() });
    setSelectedClassId(initialClassObj.id);
    setIsCalendarOpen(false);
  }, [initialClassObj]);

  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInMode, setWalkInMode] = useState<'existing' | 'guest_link'>('existing');
  const [walkInMemberId, setWalkInMemberId] = useState('');
  const [entryType, setEntryType] = useState<EntryType>('walk_in');

  const classesForSelectedDay = classesByDate[selectedDateKey] ?? [];

  // Keep selectedClassId aligned with the selected day's trainings
  const activeClass =
    classesForSelectedDay.find((c) => c.id === selectedClassId) ??
    classesForSelectedDay[0] ??
    null;

  // Nearest upcoming training (helper shortcut when today has no training)
  const nextUpcomingClass = useMemo(() => {
    const nowMs = Date.now();
    return availableClasses.find((c) => new Date(c.endsAt).getTime() >= nowMs) ?? null;
  }, [availableClasses]);

  // Build calendar grid cells for `calendarMonth`
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calendarMonth.year, calendarMonth.month, 1);
    const startWeekday = firstDay.getDay(); // 0 = Sunday (א') .. 6 = Saturday (ש')
    const daysInMonth = new Date(calendarMonth.year, calendarMonth.month + 1, 0).getDate();
    const cells: Array<{ dateKey: string; dayNum: number } | null> = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${calendarMonth.year}-${String(calendarMonth.month + 1).padStart(
        2,
        '0'
      )}-${String(d).padStart(2, '0')}`;
      cells.push({ dateKey, dayNum: d });
    }
    return cells;
  }, [calendarMonth]);

  const selectDate = (dateKey: string, closeCalendar = true) => {
    setSelectedDateKey(dateKey);
    const d = parseLocalDateKey(dateKey);
    setCalendarMonth({ year: d.getFullYear(), month: d.getMonth() });
    const dayClasses = classesByDate[dateKey] ?? [];
    setSelectedClassId(dayClasses[0]?.id ?? '');
    setShowClassDetails(true);
    if (closeCalendar) setIsCalendarOpen(false);
  };

  const shiftMonth = (delta: number) => {
    setCalendarMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  if (!currentUser) return null;

  const attendees = activeClass
    ? getAttendeesForViewer(state, currentUser.role, activeClass.id)
    : [];
  const attendedCount = attendees.filter((a) => a.status === 'attended').length;

  const selectedDateFormatted = formatDateFull(parseLocalDateKey(selectedDateKey).toISOString());
  const isTodaySelected = selectedDateKey === todayKey;

  const unregisteredMembers = state.members
    .filter(
      (m) =>
        m.id !== activeClass?.trainerId &&
        !activeClass?.trainerIds?.includes(m.id) &&
        !attendees.some((a) => a.memberId === m.id)
    )
    .map((m) => ({
      member: m,
      hasValidHealth: m.role !== 'member' || isHealthDeclarationValid(state, m.id),
    }));

  const selectedCandidate = unregisteredMembers.find((x) => x.member.id === walkInMemberId);

  const quickHealthLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?join=health${activeClass ? `&class=${activeClass.id}` : ''}`
      : `${state.settings.websiteUrl}/app`;

  const quickHealthMessage = `ברוכים הבאים לאימון של WeTrail! 🏃‍♂️\nלפני הזינוק, נא להיכנס לקישור, להזדהות ולמלא הצהרת בריאות (30 שניות):\n${quickHealthLink}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(quickHealthLink);
      showToast('הקישור המהיר להצהרת הבריאות הועתק!');
    } catch {
      showToast('הקישור מוכן לשליחה');
    }
  };

  const handleAddWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClass) return;
    const res = addWalkInAttendee({
      classId: activeClass.id,
      memberId: walkInMemberId,
      entryType,
    });
    if (!res.ok) {
      showToast(res.message);
      return;
    }
    setWalkInMemberId('');
    setShowWalkInModal(false);
  };

  return (
    <div>
      <div className="wt-sec">
        <span>סימון נוכחות באימון</span>
        {currentUser.role === 'trainer' ? (
          <span className="wt-chip wt-chip--info">מצב מאמן (ללא הצהרות בריאות ותווית מתנה)</span>
        ) : null}
      </div>

      {/* Date Header & Monthly Calendar Picker */}
      <div className="wt-card">
        <div
          className="wt-row"
          style={{ flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div>
            <div style={{ fontSize: 12, color: 'var(--wt-text-muted)', fontWeight: 700 }}>
              {isTodaySelected ? 'אימוני היום' : 'תאריך שנבחר'}
            </div>
            <div className="wt-title" style={{ fontSize: 18, marginTop: 2 }}>
              {isTodaySelected ? `היום · ${selectedDateFormatted}` : selectedDateFormatted}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!isTodaySelected ? (
              <button
                type="button"
                className="wt-btn wt-btn--outline wt-btn--sm"
                onClick={() => selectDate(todayKey, true)}
              >
                חזרה להיום
              </button>
            ) : null}
            <button
              type="button"
              className={`wt-btn wt-btn--sm ${isCalendarOpen ? '' : 'wt-btn--outline'}`}
              onClick={() => setIsCalendarOpen((v) => !v)}
            >
              <Calendar size={15} />
              {isCalendarOpen ? 'סגור לוח שנה' : 'פתח לוח שנה'}
            </button>
          </div>
        </div>

        {/* Collapsible Monthly Calendar (Current Month by default) */}
        {isCalendarOpen ? (
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 12,
              background: 'var(--wt-surface-subtle)',
              border: '1px solid var(--wt-border)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <button
                type="button"
                className="wt-pill"
                onClick={() => shiftMonth(-1)}
                aria-label="חודש קודם"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}
              >
                <ChevronRight size={16} /> חודש קודם
              </button>
              <div style={{ fontWeight: 800, fontSize: 15 }}>
                {HEBREW_MONTHS[calendarMonth.month]} {calendarMonth.year}
              </div>
              <button
                type="button"
                className="wt-pill"
                onClick={() => shiftMonth(1)}
                aria-label="חודש הבא"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}
              >
                חודש הבא <ChevronLeft size={16} />
              </button>
            </div>

            {/* Weekday headers */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                gap: 4,
                textAlign: 'center',
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--wt-text-muted)',
                marginBottom: 6,
              }}
            >
              {HEBREW_WEEKDAYS.map((wd) => (
                <div key={wd}>{wd}</div>
              ))}
            </div>

            {/* Day grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                gap: 5,
              }}
            >
              {calendarDays.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} />;
                const dayCount = classesByDate[cell.dateKey]?.length ?? 0;
                const isSelected = cell.dateKey === selectedDateKey;
                const isToday = cell.dateKey === todayKey;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => selectDate(cell.dateKey, true)}
                    style={{
                      position: 'relative',
                      padding: '8px 2px 10px',
                      borderRadius: 10,
                      border: isSelected
                        ? '2px solid #E4705A'
                        : isToday
                          ? '2px solid #100836'
                          : '1px solid var(--wt-border)',
                      background: isSelected
                        ? '#100836'
                        : dayCount > 0
                          ? 'var(--wt-card-bg, #ffffff)'
                          : 'transparent',
                      color: isSelected
                        ? '#ffffff'
                        : dayCount > 0
                          ? 'var(--wt-text)'
                          : 'var(--wt-text-muted)',
                      fontWeight: isSelected || isToday || dayCount > 0 ? 800 : 500,
                      fontSize: 13.5,
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 3,
                    }}
                  >
                    <span>{cell.dayNum}</span>
                    {dayCount > 0 ? (
                      <span
                        style={{
                          minWidth: 16,
                          height: 6,
                          borderRadius: 999,
                          background: '#E4705A',
                          display: 'inline-block',
                        }}
                        title={`${dayCount} אימונים`}
                      />
                    ) : (
                      <span style={{ height: 6 }} />
                    )}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                marginTop: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 11.5,
                color: 'var(--wt-text-muted)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span
                  style={{
                    width: 12,
                    height: 5,
                    borderRadius: 999,
                    background: '#E4705A',
                    display: 'inline-block',
                  }}
                />
                ימים עם אימונים רשומים
              </span>
              <button
                type="button"
                className="wt-pill"
                style={{ fontSize: 11.5, padding: '3px 9px' }}
                onClick={() => selectDate(todayKey, true)}
              >
                קפוץ להיום
              </button>
            </div>
          </div>
        ) : null}

        {/* Day's Scheduled Trainings */}
        {classesForSelectedDay.length === 0 ? (
          <div
            style={{
              marginTop: 14,
              padding: 14,
              borderRadius: 12,
              background: 'var(--wt-surface-subtle)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              אין אימונים רשומים ליום זה ({selectedDateFormatted})
            </div>
            <div className="wt-meta" style={{ marginTop: 4 }}>
              פתחי את לוח השנה כדי לבחור יום אחר בחודש ולסמן בו נוכחות.
            </div>
            <div
              style={{
                display: 'flex',
                gap: 8,
                justifyContent: 'center',
                flexWrap: 'wrap',
                marginTop: 12,
              }}
            >
              {!isCalendarOpen ? (
                <button
                  type="button"
                  className="wt-btn wt-btn--sm"
                  onClick={() => setIsCalendarOpen(true)}
                >
                  <Calendar size={14} /> בחר יום מלוח השנה
                </button>
              ) : null}
              {nextUpcomingClass && toLocalDateKey(nextUpcomingClass.startsAt) !== selectedDateKey ? (
                <button
                  type="button"
                  className="wt-btn wt-btn--outline wt-btn--sm"
                  onClick={() => {
                    const k = toLocalDateKey(nextUpcomingClass.startsAt);
                    selectDate(k, true);
                    setSelectedClassId(nextUpcomingClass.id);
                  }}
                >
                  עבור לאימון הקרוב ({formatDateFull(nextUpcomingClass.startsAt)} ·{' '}
                  {formatTime(nextUpcomingClass.startsAt)})
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--wt-text-muted)', marginBottom: 8 }}>
              אימונים ביום זה ({classesForSelectedDay.length}) — לחצי לבחירה:
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {classesForSelectedDay.map((c) => {
                const isPicked = activeClass?.id === c.id;
                const cAttendees = getAttendeesForViewer(state, currentUser.role, c.id);
                const cAttended = cAttendees.filter((a) => a.status === 'attended').length;
                const allTypes = [
                  ...DEFAULT_EVENT_TYPES,
                  ...(state.settings.texts?.customEventTypes || []).filter(
                    (ct) => !DEFAULT_EVENT_TYPES.some((d) => d.slug === ct.slug)
                  ),
                ];
                const typeLabel =
                  allTypes.find(
                    (t) =>
                      t.slug ===
                      (c.eventTypeSlug || (c.kind === 'premium_event' ? 'other_events' : c.kind))
                  )?.label || getClassKindLabel(c.kind);

                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      if (isPicked) {
                        setShowClassDetails((prev) => !prev);
                      } else {
                        setSelectedClassId(c.id);
                        setShowClassDetails(true);
                      }
                    }}
                    style={{
                      textAlign: 'right',
                      padding: '10px 12px',
                      borderRadius: 12,
                      border: isPicked ? '2px solid #E4705A' : '1px solid var(--wt-border)',
                      background: isPicked ? '#100836' : 'var(--wt-surface-subtle)',
                      color: isPicked ? '#ffffff' : 'var(--wt-text)',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 15 }}>{c.title}</div>
                      <div
                        style={{
                          fontSize: 12.5,
                          opacity: isPicked ? 0.85 : 0.75,
                          marginTop: 2,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Clock size={12} /> {formatTime(c.startsAt)}–{formatTime(c.endsAt)} ·{' '}
                        {typeLabel}
                      </div>
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span
                        className="wt-chip"
                        style={{
                          background: isPicked ? '#E4705A' : 'var(--wt-card-bg, #ffffff)',
                          color: isPicked ? '#ffffff' : 'var(--wt-text)',
                        }}
                      >
                        נוכחים {cAttended}/{cAttendees.length}
                      </span>
                      {isPicked ? (
                        showClassDetails ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Full Event Info Card for the Selected Training */}
        {activeClass && showClassDetails ? (() => {
          const wazeLink = buildWazeNavigationUrl(activeClass.wazeUrl, activeClass.meetingPoint);
          const routeGroups = activeClass.routeGroups ?? [];
          const hasRouteGroupGpx = routeGroups.some((rg) => rg.gpxContent || rg.gpxUrl);
          return (
            <div
              style={{
                marginTop: 12,
                padding: 13,
                borderRadius: 12,
                background: 'var(--wt-surface-subtle)',
                border: '1px solid var(--wt-border)',
              }}
            >
              <div
                className="wt-row"
                style={{ alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}
              >
                <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--wt-text)' }}>
                  פרטי האירוע
                </span>
                {onEditClass ? (
                  <button
                    type="button"
                    className="wt-pill"
                    style={{ fontSize: 12, padding: '3px 10px', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    onClick={() => onEditClass(activeClass)}
                  >
                    <Pencil size={12} /> עריכת אירוע
                  </button>
                ) : null}
              </div>

              {activeClass.coverImageUrl ? (
                <img
                  src={activeClass.coverImageUrl}
                  alt={activeClass.title}
                  className="wt-cover"
                  style={{ height: 130, marginBottom: 10, borderRadius: 10 }}
                />
              ) : null}

              <div className="wt-meta" style={{ marginTop: 0 }}>
                <strong>תאריך ושעה:</strong> {formatDateFull(activeClass.startsAt)} ·{' '}
                {formatTime(activeClass.startsAt)}–{formatTime(activeClass.endsAt)}
              </div>
              <div className="wt-meta" style={{ marginTop: 4 }}>
                <strong>מאמנים:</strong> {activeClass.trainerName || 'מאמן WeTrail'} ·{' '}
                <strong>קיבולת:</strong> {attendees.length}/{activeClass.capacity}
              </div>

              {activeClass.description ? (
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 13.5,
                    lineHeight: 1.55,
                    whiteSpace: 'pre-line',
                    color: 'var(--wt-text)',
                  }}
                >
                  {activeClass.description}
                </div>
              ) : null}

              {(activeClass.meetingPoint || wazeLink) ? (
                <div
                  style={{
                    marginTop: 10,
                    paddingTop: 10,
                    borderTop: '1px solid var(--wt-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ fontSize: 13.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={14} color="#E4705A" />
                    {activeClass.meetingPoint || 'נקודת מפגש'}
                  </div>
                  {wazeLink ? (
                    <a
                      href={wazeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wt-btn wt-btn--outline wt-btn--sm"
                    >
                      <Navigation size={13} /> ניווט ב-Waze
                    </a>
                  ) : null}
                </div>
              ) : null}

              {routeGroups.length > 0 ? (
                <div
                  style={{
                    marginTop: 10,
                    paddingTop: 10,
                    borderTop: '1px solid var(--wt-border)',
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--wt-text-muted)' }}>
                    מסלולים ({routeGroups.length})
                  </div>
                  {routeGroups.map((rg) => {
                    const allTrailsLink = normalizeExternalUrl(rg.allTrailsUrl);
                    const gpxExternalLink = normalizeExternalUrl(rg.gpxUrl);
                    return (
                      <div
                        key={rg.id}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 10,
                          background: 'var(--wt-card-bg, #ffffff)',
                          border: '1px solid var(--wt-border)',
                        }}
                      >
                        <div className="wt-row" style={{ gap: 6, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 13.5 }}>{rg.label}</strong>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {rg.distanceKm ? (
                              <span className="wt-chip wt-chip--coral">{rg.distanceKm} ק״מ</span>
                            ) : null}
                            {rg.elevationGainM ? (
                              <span className="wt-chip wt-chip--info">↗ {rg.elevationGainM} מ׳</span>
                            ) : null}
                          </div>
                        </div>
                        {(allTrailsLink || rg.gpxContent || gpxExternalLink) ? (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                            {allTrailsLink ? (
                              <a
                                href={allTrailsLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="wt-btn wt-btn--outline wt-btn--sm"
                              >
                                <ExternalLink size={12} /> AllTrails
                              </a>
                            ) : null}
                            {rg.gpxContent ? (
                              <button
                                type="button"
                                className="wt-btn wt-btn--outline wt-btn--sm"
                                onClick={() => {
                                  downloadGpxFile({
                                    id: rg.id,
                                    name: rg.gpxFileName || `${rg.label}.gpx`,
                                    content: rg.gpxContent!,
                                  });
                                  showToast(`ירד קובץ ${rg.gpxFileName || rg.label}`);
                                }}
                              >
                                <Download size={12} /> הורדת GPX
                              </button>
                            ) : gpxExternalLink ? (
                              <a
                                href={gpxExternalLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="wt-btn wt-btn--outline wt-btn--sm"
                              >
                                <Download size={12} /> קישור GPX
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {!hasRouteGroupGpx && activeClass.gpxFiles.length > 0 ? (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                  {activeClass.gpxFiles.map((gpx) => (
                    <button
                      key={gpx.id}
                      type="button"
                      className="wt-btn wt-btn--outline wt-btn--sm"
                      onClick={() => {
                        downloadGpxFile(gpx);
                        showToast(`ירד קובץ ${gpx.name}`);
                      }}
                    >
                      <Download size={13} /> {gpx.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })() : null}

        {activeClass ? (
          <div
            className="wt-row"
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid var(--wt-border)',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ fontWeight: 800, fontSize: 18, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Users size={18} color="#E4705A" />
              נוכחים {attendedCount} מתוך {attendees.length}
            </div>
            <button
              type="button"
              className="wt-btn wt-btn--sm"
              onClick={() => {
                setWalkInMode('existing');
                setWalkInMemberId('');
                setShowWalkInModal(true);
              }}
            >
              <UserPlus size={14} />
              צירוף מתאמן / קישור הצהרת בריאות
            </button>
          </div>
        ) : null}
      </div>

      {/* Attendees Checklist (Screen 9) */}
      {!activeClass ? null : attendees.length === 0 ? (
        <div className="wt-card">
          <div className="wt-meta" style={{ margin: 0 }}>
            אין עדיין נרשמים לאימון זה. ניתן לצרף מתאמן קיים (בעל הצהרת בריאות בתוקף) או לשלוח
            קישור מהיר לאורח חדש.
          </div>
        </div>
      ) : (
        attendees.map((att) => {
          const isPresent = att.status === 'attended';
          return (
            <div key={att.bookingId} className="wt-card" style={{ marginBottom: 10 }}>
              <label className="wt-check-row" style={{ cursor: 'pointer', alignItems: 'flex-start' }}>
                <input
                  type="checkbox"
                  checked={isPresent}
                  onChange={(e) => toggleAttendance(att.bookingId, e.target.checked)}
                  style={{ marginTop: 2 }}
                />
                <div style={{ flex: 1 }}>
                  <div className="wt-row">
                    <span className="wt-title" style={{ fontSize: 16 }}>
                      {att.displayName}
                    </span>
                    <span
                      className={`wt-chip ${
                        att.badgeTone === 'ok'
                          ? 'wt-chip--ok'
                          : att.badgeTone === 'warn'
                            ? 'wt-chip--warn'
                            : att.badgeTone === 'coral'
                              ? 'wt-chip--coral'
                              : 'wt-chip--info'
                      }`}
                    >
                      {att.badgeText}
                    </span>
                  </div>
                  <div className="wt-meta">
                    {att.subscriptionSummary}
                    {att.isWalkIn ? ' · צורף במקום (הצהרה אומתה ✓)' : ''}
                  </div>
                  {att.emergencyContact ? (
                    <div className="wt-meta" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <PhoneCall size={12} color="#E4705A" />
                      איש קשר לחירום: {att.emergencyContact}
                    </div>
                  ) : null}
                </div>
              </label>
            </div>
          );
        })
      )}

      {attendees.length > 0 ? (
        <button
          type="button"
          className="wt-btn"
          style={{ marginTop: 8 }}
          onClick={() => showToast(`הנוכחות נשמרה (${attendedCount}/${attendees.length} נוכחים)`)}
        >
          סיום ושמירת נוכחות
        </button>
      ) : null}

      {/* Walk-in Modal with STRICT Health Declaration Gate + Quick Guest Health Link */}
      {showWalkInModal && activeClass ? (
        <div className="wt-modal-backdrop" onClick={() => setShowWalkInModal(false)}>
          <div className="wt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wt-row" style={{ marginBottom: 12 }}>
              <span className="wt-title" style={{ fontSize: 18 }}>
                צירוף מתאמן שהגיע ללא הרשמה
              </span>
              <button
                type="button"
                onClick={() => setShowWalkInModal(false)}
                style={{ background: 'none', border: 0, color: 'var(--wt-text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="wt-seg">
              <button
                type="button"
                className={walkInMode === 'existing' ? 'active' : ''}
                onClick={() => setWalkInMode('existing')}
              >
                מתאמן קיים (עם הצהרה)
              </button>
              <button
                type="button"
                className={walkInMode === 'guest_link' ? 'active' : ''}
                onClick={() => setWalkInMode('guest_link')}
              >
                אורח חדש (קישור הצהרה)
              </button>
            </div>

            {walkInMode === 'existing' ? (
              <form onSubmit={handleAddWalkIn}>
                <div
                  className="wt-card"
                  style={{
                    marginTop: 12,
                    marginBottom: 8,
                    padding: 11,
                    background: 'var(--wt-surface-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700 }}>
                    <HeartPulse size={15} color="#E4705A" />
                    בקרת בטיחות אוטומטית: ניתן לצרף רק מי שחתם על הצהרת בריאות בתוקף.
                  </div>
                </div>

                <label className="wt-label" htmlFor="wi-mem">
                  בחירת מתאמן קיים במועדון
                </label>
                <select
                  id="wi-mem"
                  className="wt-select"
                  required
                  value={walkInMemberId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setWalkInMemberId(id);
                    const found = unregisteredMembers.find((u) => u.member.id === id);
                    if (found && found.member.role !== 'member') {
                      setEntryType('staff_as_member');
                    } else if (entryType === 'staff_as_member') {
                      setEntryType('walk_in');
                    }
                  }}
                >
                  <option value="">-- בחרי מתאמן --</option>
                  {unregisteredMembers.map(({ member, hasValidHealth }) => (
                    <option key={member.id} value={member.id} disabled={!hasValidHealth}>
                      {hasValidHealth ? '✓ ' : '⛔ חסום (אין הצהרה בתוקף) · '}
                      {member.name} ({member.phone})
                      {member.role !== 'member' ? ' · צוות כמתאמן' : ''}
                    </option>
                  ))}
                </select>

                {selectedCandidate && !selectedCandidate.hasValidHealth ? (
                  <div
                    className="wt-card"
                    style={{
                      marginTop: 10,
                      borderColor: '#b42318',
                      background: 'var(--wt-danger-bg)',
                      color: 'var(--wt-danger-text)',
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <ShieldAlert size={16} />
                      למתאמן זה אין הצהרת בריאות בתוקף — חסום לצירוף!
                    </div>
                  </div>
                ) : null}

                <label className="wt-label" htmlFor="wi-type">
                  סוג הגעה
                </label>
                <select
                  id="wi-type"
                  className="wt-select"
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value as EntryType)}
                >
                  <option value="walk_in">הגיע ללא הרשמה (מנוי / כרטיסייה)</option>
                  <option value="staff_as_member">מאמן/צוות שהגיע כמתאמן (לא נספר בדוח עבודה)</option>
                  <option value="trial_paid">אימון ניסיון / חד-פעמי</option>
                  {currentUser.role === 'admin' ? (
                    <option value="trial_gift">אימון ניסיון · מתנה (גלוי למנהלת בלבד)</option>
                  ) : null}
                </select>

                <button
                  type="submit"
                  className="wt-btn"
                  style={{ marginTop: 16 }}
                  disabled={!walkInMemberId || Boolean(selectedCandidate && !selectedCandidate.hasValidHealth)}
                >
                  צירוף וסימון כנוכח/ת
                </button>
              </form>
            ) : (
              <div style={{ marginTop: 14 }}>
                <div className="wt-card wt-card--navy">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15 }}>
                    <ShieldAlert size={18} color="#E4705A" />
                    אורח חדש חייב למלא הצהרת בריאות לפני האימון
                  </div>
                  <p className="wt-meta" style={{ marginTop: 8 }}>
                    מטעמי ביטוח ובטיחות לא ניתן להוסיף אורח חדש ידנית. שלחי לאורח את הקישור
                    המהיר — הוא מזדהה בנייד שלו וחותם על הצהרת הבריאות תוך 30 שניות, ומיד לאחר
                    מכן מופיע אוטומטית ברשימת "מתאמן קיים" לסימון נוכחות!
                  </p>

                  <div
                    dir="ltr"
                    style={{
                      marginTop: 10,
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: 'rgba(255,255,255,0.1)',
                      fontSize: 12,
                      wordBreak: 'break-all',
                    }}
                  >
                    {quickHealthLink}
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(quickHealthMessage)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="wt-btn wt-btn--sm"
                      style={{ background: '#25D366', color: '#0b2e13', flex: 1 }}
                    >
                      <MessageCircle size={15} />
                      שלח קישור בוואטסאפ לאורח
                    </a>
                    <button
                      type="button"
                      className="wt-btn wt-btn--sm"
                      style={{ flex: 1 }}
                      onClick={handleCopyLink}
                    >
                      <Copy size={14} />
                      העתק קישור
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
