import React, { useMemo, useState } from 'react';
import {
  Copy,
  HeartPulse,
  MessageCircle,
  PhoneCall,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { getAttendeesForViewer, isHealthDeclarationValid } from '../../services/wetrailEngine';
import { formatDateFull, formatTime, getClassKindLabel } from '../../utils/formatters';
import type { EntryType } from '../../types/wetrail';

export const AttendanceTab: React.FC = () => {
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

  const [selectedClassId, setSelectedClassId] = useState<string>(availableClasses[0]?.id ?? '');
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInMode, setWalkInMode] = useState<'existing' | 'guest_link'>('existing');
  const [walkInMemberId, setWalkInMemberId] = useState('');
  const [entryType, setEntryType] = useState<EntryType>('walk_in');

  if (!currentUser) return null;

  const activeClass =
    availableClasses.find((c) => c.id === selectedClassId) ?? availableClasses[0] ?? null;
  const attendees = activeClass
    ? getAttendeesForViewer(state, currentUser.role, activeClass.id)
    : [];
  const attendedCount = attendees.filter((a) => a.status === 'attended').length;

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
      {attendees.length === 0 ? (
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
