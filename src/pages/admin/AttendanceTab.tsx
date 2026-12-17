import React, { useMemo, useState } from 'react';
import { PhoneCall, UserPlus, Users, X } from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { getAttendeesForViewer } from '../../services/wetrailEngine';
import { formatDateFull, formatTime, getClassKindLabel } from '../../utils/formatters';
import type { EntryType } from '../../types/wetrail';

export const AttendanceTab: React.FC = () => {
  const { state, currentUser, toggleAttendance, addWalkInAttendee, showToast } = useWeTrail();

  const availableClasses = useMemo(() => {
    if (!currentUser) return [];
    return state.classes
      .filter((c) => {
        if (c.status === 'cancelled') return false;
        // Coach sees ONLY their own classes (Spec Section 9)
        if (currentUser.role === 'trainer') return c.trainerId === currentUser.id;
        return true;
      })
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  }, [state.classes, currentUser]);

  const [selectedClassId, setSelectedClassId] = useState<string>(availableClasses[0]?.id ?? '');
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInMode, setWalkInMode] = useState<'existing' | 'guest'>('existing');
  const [walkInMemberId, setWalkInMemberId] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [entryType, setEntryType] = useState<EntryType>('walk_in');

  if (!currentUser) return null;

  const activeClass =
    availableClasses.find((c) => c.id === selectedClassId) ?? availableClasses[0] ?? null;
  const attendees = activeClass
    ? getAttendeesForViewer(state, currentUser.role, activeClass.id)
    : [];
  const attendedCount = attendees.filter((a) => a.status === 'attended').length;

  const unregisteredMembers = state.members.filter(
    (m) =>
      m.id !== activeClass?.trainerId &&
      !attendees.some((a) => a.memberId === m.id)
  );

  const handleAddWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClass) return;
    const res = addWalkInAttendee({
      classId: activeClass.id,
      memberId: walkInMode === 'existing' ? walkInMemberId : undefined,
      guestName: walkInMode === 'guest' ? guestName : undefined,
      guestPhone: walkInMode === 'guest' ? guestPhone : undefined,
      entryType,
    });
    if (!res.ok) {
      showToast(res.message);
      return;
    }
    setGuestName('');
    setGuestPhone('');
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

      {/* Class Selector */}
      <div className="wt-card">
        <label className="wt-label" htmlFor="att-cls" style={{ marginTop: 0 }}>
          בחירת אימון / אירוע
        </label>
        <select
          id="att-cls"
          className="wt-select"
          value={activeClass?.id ?? ''}
          onChange={(e) => setSelectedClassId(e.target.value)}
        >
          {availableClasses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} · {formatDateFull(c.startsAt)} {formatTime(c.startsAt)} ({getClassKindLabel(c.kind)})
            </option>
          ))}
        </select>

        {activeClass ? (
          <div className="wt-row" style={{ marginTop: 12, flexWrap: 'wrap' }}>
            <div style={{ fontWeight: 800, fontSize: 18, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Users size={18} color="#E4705A" />
              נוכחים {attendedCount} מתוך {attendees.length}
            </div>
            <button
              type="button"
              className="wt-btn wt-btn--sm"
              onClick={() => setShowWalkInModal(true)}
            >
              <UserPlus size={14} />
              הוסף מתאמן שהגיע ללא הרשמה
            </button>
          </div>
        ) : null}
      </div>

      {/* Attendees Checklist (Screen 9) */}
      {attendees.length === 0 ? (
        <div className="wt-card">
          <div className="wt-meta" style={{ margin: 0 }}>
            אין עדיין נרשמים לאימון זה. ניתן להוסיף מתאמן שהגיע במקום בכפתור למעלה.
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
                    {att.isWalkIn ? ' · נוסף במקום' : ''}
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

      {/* Walk-in / Unregistered Attendee Modal */}
      {showWalkInModal && activeClass ? (
        <div className="wt-modal-backdrop" onClick={() => setShowWalkInModal(false)}>
          <div className="wt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wt-row" style={{ marginBottom: 12 }}>
              <span className="wt-title" style={{ fontSize: 18 }}>
                הוספת מתאמן שהגיע ללא הרשמה
              </span>
              <button
                type="button"
                onClick={() => setShowWalkInModal(false)}
                style={{ background: 'none', border: 0, color: 'var(--wt-text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddWalkIn}>
              <div className="wt-seg">
                <button
                  type="button"
                  className={walkInMode === 'existing' ? 'active' : ''}
                  onClick={() => setWalkInMode('existing')}
                >
                  מתאמן קיים במועדון
                </button>
                <button
                  type="button"
                  className={walkInMode === 'guest' ? 'active' : ''}
                  onClick={() => setWalkInMode('guest')}
                >
                  אורח / אימון ניסיון חדש
                </button>
              </div>

              {walkInMode === 'existing' ? (
                <>
                  <label className="wt-label" htmlFor="wi-mem">
                    בחירת מתאמן
                  </label>
                  <select
                    id="wi-mem"
                    className="wt-select"
                    required
                    value={walkInMemberId}
                    onChange={(e) => setWalkInMemberId(e.target.value)}
                  >
                    <option value="">-- בחרי מתאמן --</option>
                    {unregisteredMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.phone}){m.role !== 'member' ? ' · צוות (כמתאמן)' : ''}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <label className="wt-label" htmlFor="wi-gname">
                    שם מלא של האורח/ת
                  </label>
                  <input
                    id="wi-gname"
                    className="wt-input"
                    required
                    placeholder="למשל: יואב כהן"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                  <label className="wt-label" htmlFor="wi-gphone">
                    טלפון נייד
                  </label>
                  <input
                    id="wi-gphone"
                    className="wt-input"
                    dir="ltr"
                    placeholder="052-0000000"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                  />
                </>
              )}

              <label className="wt-label" htmlFor="wi-type">
                סוג הגעה
              </label>
              <select
                id="wi-type"
                className="wt-select"
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as EntryType)}
              >
                <option value="walk_in">הגיע ללא הרשמה (מנוי/כרטיסייה)</option>
                <option value="staff_as_member">מאמן/צוות שהגיע כמתאמן (לא נספר בדוח עבודה)</option>
                <option value="trial_paid">אימון ניסיון / חד-פעמי</option>
                {currentUser.role === 'admin' ? (
                  <option value="trial_gift">אימון ניסיון · מתנה (גלוי למנהלת בלבד)</option>
                ) : null}
              </select>

              <button type="submit" className="wt-btn" style={{ marginTop: 18 }}>
                הוספה וסימון כנוכח/ת
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
};
