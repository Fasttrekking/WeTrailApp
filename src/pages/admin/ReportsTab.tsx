import React, { useMemo, useState } from 'react';
import { Briefcase, CalendarRange, Download, Filter, User } from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { downloadCsv, formatDateShort, formatTime, getClassKindLabel } from '../../utils/formatters';

type KindFilter = 'all' | 'regular' | 'shishitrail' | 'premium_event' | 'trial';
type RangePreset = 'all' | 'month' | 'prev_month' | 'custom';

function toDateInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const ReportsTab: React.FC = () => {
  const { state, showToast } = useWeTrail();

  const now = new Date();
  const [preset, setPreset] = useState<RangePreset>('all');
  const [fromDateStr, setFromDateStr] = useState<string>(
    toDateInput(new Date(now.getFullYear(), now.getMonth(), 1))
  );
  const [toDateStr, setToDateStr] = useState<string>(
    toDateInput(new Date(now.getFullYear(), now.getMonth() + 1, 0))
  );

  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [selectedMemberId, setSelectedMemberId] = useState<string>('all');
  const [selectedCoachId, setSelectedCoachId] = useState<string>('all');

  const applyPreset = (next: RangePreset) => {
    setPreset(next);
    const today = new Date();
    if (next === 'month') {
      setFromDateStr(toDateInput(new Date(today.getFullYear(), today.getMonth(), 1)));
      setToDateStr(toDateInput(new Date(today.getFullYear(), today.getMonth() + 1, 0)));
    } else if (next === 'prev_month') {
      setFromDateStr(toDateInput(new Date(today.getFullYear(), today.getMonth() - 1, 1)));
      setToDateStr(toDateInput(new Date(today.getFullYear(), today.getMonth(), 0)));
    }
  };

  const dateBounds = useMemo(() => {
    if (preset === 'all') {
      return { from: new Date(2020, 0, 1), to: new Date(2035, 11, 31, 23, 59, 59) };
    }
    const from = fromDateStr ? new Date(`${fromDateStr}T00:00:00`) : new Date(2020, 0, 1);
    const to = toDateStr ? new Date(`${toDateStr}T23:59:59`) : new Date(2035, 11, 31, 23, 59, 59);
    return { from, to };
  }, [preset, fromDateStr, toDateStr]);

  const activeSubsCount = state.subscriptions.filter(
    (s) => (s.status === 'active' || s.status === 'cancellation_pending') && s.paymentVerified
  ).length;

  const revenue = state.payments
    .filter(
      (p) =>
        (p.status === 'auto_verified' || p.status === 'manually_matched') &&
        new Date(p.receivedAt) >= dateBounds.from &&
        new Date(p.receivedAt) <= dateBounds.to &&
        (selectedMemberId === 'all' || p.memberId === selectedMemberId)
    )
    .reduce((sum, p) => sum + p.amount, 0);

  const cancellationsCount = state.bookings.filter(
    (b) =>
      (b.status === 'cancelled_in_time' || b.status === 'cancelled_late') &&
      new Date(b.bookedAt) >= dateBounds.from &&
      new Date(b.bookedAt) <= dateBounds.to &&
      (selectedMemberId === 'all' || b.memberId === selectedMemberId)
  ).length;

  // Attendees filtered by Date Range + Class Kind + Specific Member + Specific Coach
  const filteredAttendanceRows = useMemo(() => {
    return state.bookings
      .filter((b) => b.status === 'booked' || b.status === 'attended' || b.status === 'no_show')
      .map((b) => {
        const cls = state.classes.find((c) => c.id === b.classId);
        const member = b.memberId ? state.members.find((m) => m.id === b.memberId) : undefined;
        return { booking: b, cls, member };
      })
      .filter(({ booking, cls }) => {
        if (!cls) return false;
        const t = new Date(cls.startsAt);
        if (t < dateBounds.from || t > dateBounds.to) return false;
        if (selectedMemberId !== 'all' && booking.memberId !== selectedMemberId) return false;
        if (
          selectedCoachId !== 'all' &&
          cls.trainerId !== selectedCoachId &&
          !cls.trainerIds?.includes(selectedCoachId)
        )
          return false;
        if (kindFilter === 'all') return true;
        if (kindFilter === 'trial') {
          return (
            booking.entryType === 'trial_gift' ||
            booking.entryType === 'trial_paid' ||
            booking.entryType === 'single_paid'
          );
        }
        return cls.kind === kindFilter;
      });
  }, [
    state.bookings,
    state.classes,
    state.members,
    dateBounds,
    kindFilter,
    selectedMemberId,
    selectedCoachId,
  ]);

  const classesInScope = new Set(filteredAttendanceRows.map((r) => r.cls!.id)).size;
  const avgAttendance =
    classesInScope > 0 ? (filteredAttendanceRows.length / classesInScope).toFixed(1) : '0';

  const entryLabel = (entryType: string) => {
    switch (entryType) {
      case 'subscription':
        return 'מנוי חודשי';
      case 'punch_card':
        return 'כרטיסייה';
      case 'shishitrail_gift':
        return 'מתנת שישיטרייל';
      case 'trial_gift':
        return 'ניסיון · מתנה';
      case 'trial_paid':
      case 'single_paid':
        return 'חד-פעמי / ניסיון בתשלום';
      case 'walk_in':
        return 'הגיע ללא הרשמה';
      case 'staff_as_member':
        return 'מאמן כמתאמן (לא בדוח עבודה)';
      default:
        return entryType;
    }
  };

  // Trainer Work Report: counts ONLY classes where coach was assigned trainer (excludes coach-as-member!)
  const coaches = useMemo(
    () => state.members.filter((m) => m.role === 'trainer' || m.role === 'admin'),
    [state.members]
  );

  const coachWorkRows = useMemo(() => {
    return state.classes
      .filter((c) => {
        if (c.status === 'cancelled') return false;
        const t = new Date(c.startsAt);
        if (t < dateBounds.from || t > dateBounds.to) return false;
        if (
          selectedCoachId !== 'all' &&
          c.trainerId !== selectedCoachId &&
          !c.trainerIds?.includes(selectedCoachId)
        )
          return false;
        return true;
      })
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  }, [state.classes, dateBounds, selectedCoachId]);

  const coachSummary = useMemo(() => {
    return coaches
      .filter((coach) => selectedCoachId === 'all' || coach.id === selectedCoachId)
      .map((coach) => {
        const coachedClasses = coachWorkRows.filter(
          (c) => c.trainerId === coach.id || Boolean(c.trainerIds?.includes(coach.id))
        );
        const participatedAsMemberCount = state.bookings.filter((b) => {
          if (b.memberId !== coach.id) return false;
          if (b.status !== 'booked' && b.status !== 'attended') return false;
          const cls = state.classes.find((c) => c.id === b.classId);
          if (!cls || cls.status === 'cancelled') return false;
          if (cls.trainerId === coach.id || cls.trainerIds?.includes(coach.id)) return false;
          const t = new Date(cls.startsAt);
          return t >= dateBounds.from && t <= dateBounds.to;
        }).length;

        return {
          coach,
          coachedClasses,
          coachedCount: coachedClasses.length,
          participatedAsMemberCount,
        };
      });
  }, [coaches, coachWorkRows, state.bookings, state.classes, dateBounds, selectedCoachId]);

  const selectedMemberObj =
    selectedMemberId !== 'all'
      ? state.members.find((m) => m.id === selectedMemberId)
      : undefined;

  const periodTag = preset === 'all' ? 'כל התקופה' : `${fromDateStr} עד ${toDateStr}`;

  const handleExportAttendees = () => {
    downloadCsv(
      `wetrail-attendees-${kindFilter}-${preset}.csv`,
      ['שם מתאמן', 'טלפון', 'אימון / אירוע', 'מאמן', 'סוג אימון', 'תאריך', 'סוג כניסה', 'סטטוס'],
      filteredAttendanceRows.map(({ booking, cls, member }) => [
        member?.name ?? booking.guestName ?? 'אורח',
        member?.phone ?? booking.guestPhone ?? '',
        cls!.title,
        cls!.trainerName,
        getClassKindLabel(cls!.kind),
        `${formatDateShort(cls!.startsAt)} ${formatTime(cls!.startsAt)}`,
        entryLabel(booking.entryType),
        booking.status === 'attended' ? 'נכח' : 'רשום',
      ])
    );
    showToast('דוח הנוכחים המסונן ירד כקובץ CSV (מוכן לאקסל בעברית)');
  };

  const handleExportCoachWork = () => {
    downloadCsv(
      `wetrail-coach-work-${preset}.csv`,
      ['שם מאמן', 'אימון / אירוע שאימן', 'סוג אימון', 'תאריך ושעה', 'מספר רשומים/נוכחים'],
      coachWorkRows.map((cls) => {
        const coach = state.members.find((m) => m.id === cls.trainerId);
        const count = state.bookings.filter(
          (b) => b.classId === cls.id && (b.status === 'booked' || b.status === 'attended')
        ).length;
        return [
          coach?.name ?? cls.trainerName,
          cls.title,
          getClassKindLabel(cls.kind),
          `${formatDateShort(cls.startsAt)} ${formatTime(cls.startsAt)}`,
          count,
        ];
      })
    );
    showToast('דוח עבודה למאמנים ירד כקובץ CSV (ללא אימונים שאליהם הגיעו כמתאמנים)');
  };

  const handleExportRevenue = () => {
    const filteredPayments = state.payments.filter(
      (p) =>
        new Date(p.receivedAt) >= dateBounds.from &&
        new Date(p.receivedAt) <= dateBounds.to &&
        (selectedMemberId === 'all' || p.memberId === selectedMemberId)
    );
    downloadCsv(
      `wetrail-revenue-${preset}.csv`,
      ['תאריך', 'מזהה UPay', 'מייל משלם', 'מוצר', 'סכום (₪)', 'סטטוס'],
      filteredPayments.map((p) => [
        new Date(p.receivedAt).toLocaleDateString('he-IL'),
        p.upayTxId,
        p.payerEmail,
        p.productLabel,
        p.amount,
        p.status,
      ])
    );
    showToast('דוח ההכנסות ירד כקובץ CSV');
  };

  return (
    <div>
      <div className="wt-sec">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <CalendarRange size={15} color="#E4705A" />
          סינון דוחות לפי תקופה, מתאמן ומאמן
        </span>
        <span className="wt-chip wt-chip--info">{periodTag}</span>
      </div>

      {/* Period & Member / Coach Filter Card */}
      <div className="wt-card">
        <div className="wt-pills" style={{ marginTop: 0 }}>
          {[
            { id: 'all' as const, label: 'כל התקופה' },
            { id: 'month' as const, label: 'החודש' },
            { id: 'prev_month' as const, label: 'חודש קודם' },
            { id: 'custom' as const, label: 'טווח תאריכים מותאם' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              className={`wt-pill ${preset === p.id ? 'active' : ''}`}
              onClick={() => applyPreset(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Always-accessible custom date inputs */}
        <div className="wt-grid-2" style={{ marginTop: 6 }}>
          <div>
            <label className="wt-label" htmlFor="rep-from" style={{ marginTop: 4 }}>
              מתאריך
            </label>
            <input
              id="rep-from"
              type="date"
              className="wt-input"
              dir="ltr"
              value={fromDateStr}
              onChange={(e) => {
                setFromDateStr(e.target.value);
                setPreset('custom');
              }}
            />
          </div>
          <div>
            <label className="wt-label" htmlFor="rep-to" style={{ marginTop: 4 }}>
              עד תאריך
            </label>
            <input
              id="rep-to"
              type="date"
              className="wt-input"
              dir="ltr"
              value={toDateStr}
              onChange={(e) => {
                setToDateStr(e.target.value);
                setPreset('custom');
              }}
            />
          </div>
        </div>

        {/* Specific Member & Coach Selectors */}
        <div className="wt-grid-2" style={{ marginTop: 8 }}>
          <div>
            <label className="wt-label" htmlFor="rep-member">
              <User size={12} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
              סינון לפי מתאמן ספציפי
            </label>
            <select
              id="rep-member"
              className="wt-select"
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
            >
              <option value="all">כל המתאמנים</option>
              {state.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.phone})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="wt-label" htmlFor="rep-coach">
              <Briefcase size={12} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
              סינון לפי מאמן ספציפי
            </label>
            <select
              id="rep-coach"
              className="wt-select"
              value={selectedCoachId}
              onChange={(e) => setSelectedCoachId(e.target.value)}
            >
              <option value="all">כל המאמנים</option>
              {coaches.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedMemberId !== 'all' || selectedCoachId !== 'all' || preset !== 'all' || kindFilter !== 'all' ? (
          <button
            type="button"
            className="wt-btn wt-btn--outline wt-btn--sm"
            style={{ marginTop: 12 }}
            onClick={() => {
              setPreset('all');
              setKindFilter('all');
              setSelectedMemberId('all');
              setSelectedCoachId('all');
            }}
          >
            נקה את כל הסינונים
          </button>
        ) : null}
      </div>

      {/* 4 KPI Cards (Screen 12) */}
      <div className="wt-grid-4">
        <div className="wt-card" style={{ marginBottom: 0 }}>
          <div className="wt-meta" style={{ margin: 0 }}>
            {selectedMemberObj ? `הגעות של ${selectedMemberObj.name}` : 'מנויים פעילים'}
          </div>
          <div className="wt-time" style={{ fontSize: 30, color: '#E4705A', marginTop: 6 }}>
            {selectedMemberObj ? filteredAttendanceRows.length : activeSubsCount}
          </div>
        </div>
        <div className="wt-card" style={{ marginBottom: 0 }}>
          <div className="wt-meta" style={{ margin: 0 }}>
            ממוצע נרשמים לאימון
          </div>
          <div className="wt-time" style={{ fontSize: 30, color: '#E4705A', marginTop: 6 }}>
            {avgAttendance}
          </div>
        </div>
        <div className="wt-card" style={{ marginBottom: 0 }}>
          <div className="wt-meta" style={{ margin: 0 }}>
            הכנסות מאומתות UPay
          </div>
          <div className="wt-time" style={{ fontSize: 30, color: '#E4705A', marginTop: 6 }}>
            ₪{revenue}
          </div>
        </div>
        <div className="wt-card" style={{ marginBottom: 0 }}>
          <div className="wt-meta" style={{ margin: 0 }}>
            ביטולים בתקופה
          </div>
          <div className="wt-time" style={{ fontSize: 30, color: '#E4705A', marginTop: 6 }}>
            {cancellationsCount}
          </div>
        </div>
      </div>

      {/* Filter Attendees by Class Kind */}
      <div className="wt-sec" style={{ marginTop: 10 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Filter size={14} color="#E4705A" />
          נוכחים והרשמות לפי סינון ({filteredAttendanceRows.length})
        </span>
      </div>

      <div className="wt-pills">
        {[
          { id: 'all' as const, label: 'כל הסוגים' },
          { id: 'regular' as const, label: 'אימון רגיל' },
          { id: 'shishitrail' as const, label: 'שישיטרייל' },
          { id: 'premium_event' as const, label: 'אירוע פרימיום' },
          { id: 'trial' as const, label: 'אימוני ניסיון / חד-פעמי' },
        ].map((k) => (
          <button
            key={k.id}
            type="button"
            className={`wt-pill ${kindFilter === k.id ? 'active' : ''}`}
            onClick={() => setKindFilter(k.id)}
          >
            {k.label}
          </button>
        ))}
      </div>

      {filteredAttendanceRows.length === 0 ? (
        <div className="wt-card">
          <div className="wt-meta" style={{ margin: 0 }}>
            אין נוכחים/נרשמים התואמים לתקופה ולסינון שנבחרו.
          </div>
        </div>
      ) : (
        filteredAttendanceRows.map(({ booking, cls, member }) => (
          <div key={booking.id} className="wt-card" style={{ marginBottom: 8, padding: 13 }}>
            <div className="wt-row">
              <div>
                <div className="wt-title" style={{ fontSize: 15 }}>
                  {member?.name ?? booking.guestName ?? 'אורח'}
                </div>
                <div className="wt-meta">
                  {cls!.title} · מאמן: {cls!.trainerName} · {formatDateShort(cls!.startsAt)}{' '}
                  {formatTime(cls!.startsAt)}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                <span className="wt-chip wt-chip--info">{entryLabel(booking.entryType)}</span>
                <span className="wt-meta" style={{ margin: 0 }}>
                  {booking.status === 'attended' ? 'נכח ✓' : 'רשום'}
                </span>
              </div>
            </div>
          </div>
        ))
      )}

      {/* COACH WORK REPORT (ONLY classes where coach actually coached — excludes coach-as-member!) */}
      <div className="wt-sec" style={{ marginTop: 14 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Briefcase size={14} color="#E4705A" />
          דוח עבודה למאמנים ({periodTag} · סופר רק אימונים שאימן בפועל)
        </span>
      </div>

      <div className="wt-admin-cols">
        {coachSummary.map(({ coach, coachedClasses, coachedCount, participatedAsMemberCount }) => (
          <div key={coach.id} className="wt-card" style={{ marginBottom: 8 }}>
            <div className="wt-row">
              <div>
                <div className="wt-title" style={{ fontSize: 16 }}>
                  {coach.name}
                </div>
                <div className="wt-meta">
                  אימן בפועל: <strong>{coachedCount} אימונים</strong> (נספר בדוח עבודה)
                </div>
                {participatedAsMemberCount > 0 ? (
                  <div className="wt-meta" style={{ color: 'var(--wt-info-text)', fontWeight: 600 }}>
                    הגיע כמתאמן: {participatedAsMemberCount} אימונים (מוחרג מדוח העבודה ✓)
                  </div>
                ) : null}
              </div>
              <span className="wt-chip wt-chip--coral">{coachedCount} אימונים</span>
            </div>

            {coachedClasses.length > 0 ? (
              <div
                style={{
                  marginTop: 10,
                  paddingTop: 8,
                  borderTop: '1px solid var(--wt-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                {coachedClasses.map((c) => (
                  <div key={c.id} className="wt-row" style={{ fontSize: 13 }}>
                    <span>{c.title}</span>
                    <span className="wt-meta" style={{ margin: 0 }}>
                      {formatDateShort(c.startsAt)} · {formatTime(c.startsAt)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {/* Exports */}
      <div className="wt-sec">הורדת דוחות מסוננים (CSV)</div>
      <div className="wt-admin-cols">
        <div className="wt-card wt-row">
          <div>
            <div className="wt-title" style={{ fontSize: 15 }}>
              דוח עבודה למאמנים (רק אימונים שאימנו)
            </div>
            <div className="wt-meta">
              {coachWorkRows.length} אימונים · {periodTag}
            </div>
          </div>
          <button
            type="button"
            className="wt-btn wt-btn--outline wt-btn--sm"
            onClick={handleExportCoachWork}
          >
            <Download size={14} /> הורדה
          </button>
        </div>

        <div className="wt-card wt-row">
          <div>
            <div className="wt-title" style={{ fontSize: 15 }}>
              נוכחות לפי סינון (תקופה / מתאמן / סוג אימון)
            </div>
            <div className="wt-meta">
              {filteredAttendanceRows.length} שורות · {periodTag}
            </div>
          </div>
          <button
            type="button"
            className="wt-btn wt-btn--outline wt-btn--sm"
            onClick={handleExportAttendees}
          >
            <Download size={14} /> הורדה
          </button>
        </div>

        <div className="wt-card wt-row">
          <div>
            <div className="wt-title" style={{ fontSize: 15 }}>
              הכנסות ואישורי UPay
            </div>
            <div className="wt-meta">
              ₪{revenue} · {periodTag}
            </div>
          </div>
          <button
            type="button"
            className="wt-btn wt-btn--outline wt-btn--sm"
            onClick={handleExportRevenue}
          >
            <Download size={14} /> הורדה
          </button>
        </div>
      </div>
    </div>
  );
};
