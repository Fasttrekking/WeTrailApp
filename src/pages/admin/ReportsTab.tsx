import React, { useMemo, useState } from 'react';
import { Briefcase, Download, Filter } from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { downloadCsv, formatDateShort, formatTime, getClassKindLabel } from '../../utils/formatters';

type KindFilter = 'all' | 'regular' | 'shishitrail' | 'premium_event' | 'trial';
type RangePreset = 'month' | 'prev_month' | 'all';

export const ReportsTab: React.FC = () => {
  const { state, showToast } = useWeTrail();
  const [preset, setPreset] = useState<RangePreset>('all');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [selectedCoachId, setSelectedCoachId] = useState<string>('all');

  const dateBounds = useMemo(() => {
    const now = new Date();
    if (preset === 'month') {
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      const to = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      return { from, to };
    }
    if (preset === 'prev_month') {
      const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const to = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      return { from, to };
    }
    return { from: new Date(2020, 0, 1), to: new Date(2035, 11, 31) };
  }, [preset]);

  const activeSubsCount = state.subscriptions.filter(
    (s) => (s.status === 'active' || s.status === 'cancellation_pending') && s.paymentVerified
  ).length;

  const revenue = state.payments
    .filter(
      (p) =>
        (p.status === 'auto_verified' || p.status === 'manually_matched') &&
        new Date(p.receivedAt) >= dateBounds.from &&
        new Date(p.receivedAt) <= dateBounds.to
    )
    .reduce((sum, p) => sum + p.amount, 0);

  const cancellationsCount = state.bookings.filter(
    (b) =>
      (b.status === 'cancelled_in_time' || b.status === 'cancelled_late') &&
      new Date(b.bookedAt) >= dateBounds.from &&
      new Date(b.bookedAt) <= dateBounds.to
  ).length;

  // Detailed attendees rows filtered by Class Kind (User Request #3!)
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
  }, [state.bookings, state.classes, state.members, dateBounds, kindFilter]);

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

  const handleExportAttendees = () => {
    downloadCsv(
      `wetrail-attendees-${kindFilter}.csv`,
      ['שם מתאמן', 'טלפון', 'אימון / אירוע', 'סוג אימון', 'תאריך', 'סוג כניסה', 'סטטוס'],
      filteredAttendanceRows.map(({ booking, cls, member }) => [
        member?.name ?? booking.guestName ?? 'אורח',
        member?.phone ?? booking.guestPhone ?? '',
        cls!.title,
        getClassKindLabel(cls!.kind),
        `${formatDateShort(cls!.startsAt)} ${formatTime(cls!.startsAt)}`,
        entryLabel(booking.entryType),
        booking.status === 'attended' ? 'נכח' : 'רשום',
      ])
    );
    showToast('דוח הנוכחים ירד כקובץ CSV (מוכן לאקסל בעברית)');
  };

  // Trainer Work Report: counts ONLY classes where coach was the assigned trainer (NEVER as a participant!)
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
        if (selectedCoachId !== 'all' && c.trainerId !== selectedCoachId) return false;
        return true;
      })
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  }, [state.classes, dateBounds, selectedCoachId]);

  const coachSummary = useMemo(() => {
    return coaches
      .filter((coach) => selectedCoachId === 'all' || coach.id === selectedCoachId)
      .map((coach) => {
        const coachedClasses = coachWorkRows.filter((c) => c.trainerId === coach.id);
        const participatedAsMemberCount = state.bookings.filter((b) => {
          if (b.memberId !== coach.id) return false;
          if (b.status !== 'booked' && b.status !== 'attended') return false;
          const cls = state.classes.find((c) => c.id === b.classId);
          if (!cls || cls.status === 'cancelled') return false;
          if (cls.trainerId === coach.id) return false; // already their own coached class
          const t = new Date(cls.startsAt);
          return t >= dateBounds.from && t <= dateBounds.to;
        }).length;

        return {
          coach,
          coachedCount: coachedClasses.length,
          participatedAsMemberCount,
        };
      });
  }, [coaches, coachWorkRows, state.bookings, state.classes, dateBounds, selectedCoachId]);

  const handleExportCoachWork = () => {
    downloadCsv(
      'wetrail-coach-work-report.csv',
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
    downloadCsv(
      'wetrail-revenue.csv',
      ['תאריך', 'מזהה UPay', 'מייל משלם', 'מוצר', 'סכום (₪)', 'סטטוס'],
      state.payments.map((p) => [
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
      <div className="wt-sec">דוחות ומדדים</div>

      <div className="wt-pills">
        {[
          { id: 'all' as const, label: 'כל התקופה' },
          { id: 'month' as const, label: 'החודש' },
          { id: 'prev_month' as const, label: 'חודש קודם' },
        ].map((p) => (
          <button
            key={p.id}
            type="button"
            className={`wt-pill ${preset === p.id ? 'active' : ''}`}
            onClick={() => setPreset(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* 4 KPI Cards (Screen 12) */}
      <div className="wt-grid-4">
        <div className="wt-card" style={{ marginBottom: 0 }}>
          <div className="wt-meta" style={{ margin: 0 }}>
            מנויים פעילים
          </div>
          <div className="wt-time" style={{ fontSize: 30, color: '#E4705A', marginTop: 6 }}>
            {activeSubsCount}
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
            ביטולים
          </div>
          <div className="wt-time" style={{ fontSize: 30, color: '#E4705A', marginTop: 6 }}>
            {cancellationsCount}
          </div>
        </div>
      </div>

      {/* Filter Attendees by Class Kind (User Request #3) */}
      <div className="wt-sec" style={{ marginTop: 10 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Filter size={14} color="#E4705A" />
          צפייה בנוכחים לפי סוג אימון ({filteredAttendanceRows.length})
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
            אין נוכחים/נרשמים התואמים לסינון שנבחר.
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
                  {cls!.title} · {formatDateShort(cls!.startsAt)} {formatTime(cls!.startsAt)}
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
          דוח עבודה למאמנים (סופר רק אימונים שאימן בפועל · לא סופר הגעה כמתאמן)
        </span>
      </div>

      <div className="wt-pills">
        <button
          type="button"
          className={`wt-pill ${selectedCoachId === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCoachId('all')}
        >
          כל המאמנים
        </button>
        {coaches.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`wt-pill ${selectedCoachId === c.id ? 'active' : ''}`}
            onClick={() => setSelectedCoachId(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="wt-admin-cols">
        {coachSummary.map(({ coach, coachedCount, participatedAsMemberCount }) => (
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
          </div>
        ))}
      </div>

      {/* Exports */}
      <div className="wt-sec">הורדת דוחות מלאים (CSV)</div>
      <div className="wt-admin-cols">
        <div className="wt-card wt-row">
          <div>
            <div className="wt-title" style={{ fontSize: 15 }}>
              דוח עבודה למאמנים (רק אימונים שאימנו)
            </div>
            <div className="wt-meta">{coachWorkRows.length} אימונים מאושרים</div>
          </div>
          <button type="button" className="wt-btn wt-btn--outline wt-btn--sm" onClick={handleExportCoachWork}>
            <Download size={14} /> הורדה
          </button>
        </div>

        <div className="wt-card wt-row">
          <div>
            <div className="wt-title" style={{ fontSize: 15 }}>
              נוכחות לפי סוג אימון (מסונן)
            </div>
            <div className="wt-meta">{filteredAttendanceRows.length} שורות</div>
          </div>
          <button type="button" className="wt-btn wt-btn--outline wt-btn--sm" onClick={handleExportAttendees}>
            <Download size={14} /> הורדה
          </button>
        </div>

        <div className="wt-card wt-row">
          <div>
            <div className="wt-title" style={{ fontSize: 15 }}>
              הכנסות ואישורי UPay
            </div>
            <div className="wt-meta">{state.payments.length} עסקאות</div>
          </div>
          <button type="button" className="wt-btn wt-btn--outline wt-btn--sm" onClick={handleExportRevenue}>
            <Download size={14} /> הורדה
          </button>
        </div>
      </div>
    </div>
  );
};
