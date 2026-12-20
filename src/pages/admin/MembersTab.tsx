import React, { useState } from 'react';
import { AlertTriangle, Gift, HeartPulse, Search, ShieldCheck, UserCog, X } from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import {
  getMemberHealthDeclaration,
  getMemberLatestSubscription,
  getMemberShishiTrailGifts,
  getMemberTrialGifts,
} from '../../services/wetrailEngine';
import { getGenderLabel } from '../../utils/validators';
import type { Member, MemberRole } from '../../types/wetrail';

type MemberFilter = 'members' | 'active' | 'expired' | 'health_flag' | 'staff';

export const MembersTab: React.FC = () => {
  const {
    state,
    updateMemberAdmin,
    grantMemberGift,
    logHealthDeclarationView,
  } = useWeTrail();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MemberFilter>('members');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  // Edit form inside Member Card
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<MemberRole>('member');
  const [giftCount, setGiftCount] = useState('5');

  const openMemberCard = (m: Member) => {
    setSelectedMemberId(m.id);
    setEditName(m.name);
    setEditPhone(m.phone.startsWith('pending-') ? '' : m.phone);
    setEditEmail(m.email);
    setEditRole(m.role);
    logHealthDeclarationView(m.id);
  };

  const filtered = state.members.filter((m) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.includes(q);
    if (!matchesQ) return false;

    const { subscription } = getMemberLatestSubscription(state, m.id);
    const hasShishi = getMemberShishiTrailGifts(state, m.id).length > 0;
    const isActive =
      (subscription &&
        (subscription.status === 'active' || subscription.status === 'cancellation_pending') &&
        subscription.paymentVerified) ||
      hasShishi;
    const hd = getMemberHealthDeclaration(state, m.id);

    if (filter === 'staff') return m.role !== 'member';
    if (filter === 'members') return m.role === 'member';
    if (filter === 'active') return m.role === 'member' && Boolean(isActive);
    if (filter === 'expired') return m.role === 'member' && !isActive;
    if (filter === 'health_flag') return Boolean(hd?.hasFlags);
    return true;
  });

  const selectedMember = selectedMemberId
    ? state.members.find((m) => m.id === selectedMemberId) ?? null
    : null;
  const selectedHd = selectedMember ? getMemberHealthDeclaration(state, selectedMember.id) : undefined;
  const selectedSub = selectedMember ? getMemberLatestSubscription(state, selectedMember.id) : {};
  const selectedGifts = selectedMember
    ? [
        ...getMemberShishiTrailGifts(state, selectedMember.id),
        ...getMemberTrialGifts(state, selectedMember.id),
      ]
    : [];

  return (
    <div>
      <div className="wt-sec">מתאמנים וצוות ({filtered.length})</div>

      <div style={{ position: 'relative', marginBottom: 10 }}>
        <Search
          size={16}
          color="#4B476A"
          style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          type="search"
          className="wt-input"
          style={{ paddingRight: 40 }}
          placeholder="חיפוש לפי שם, מייל או טלפון..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="wt-pills">
        {[
          { id: 'members' as const, label: 'מתאמנים' },
          { id: 'active' as const, label: 'פעילים / זכאים' },
          { id: 'expired' as const, label: 'ללא מנוי / פג תוקף' },
          { id: 'health_flag' as const, label: 'דגל בריאות' },
          { id: 'staff' as const, label: 'צוות ומנהלים' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            className={`wt-pill ${filter === f.id ? 'active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="wt-card">
          <div className="wt-meta" style={{ margin: 0 }}>
            {filter === 'members'
              ? 'אין עדיין מתאמנים ברשימה (מנהלים ומאמנים מופיעים תחת "צוות ומנהלים").'
              : 'לא נמצאו רשומות בסינון זה.'}
          </div>
        </div>
      ) : null}

      <div className="wt-admin-cols">
        {filtered.map((m) => {
          const { subscription, plan } = getMemberLatestSubscription(state, m.id);
          const shishi = getMemberShishiTrailGifts(state, m.id).reduce((s, g) => s + g.remainingCount, 0);
          const trial = getMemberTrialGifts(state, m.id).reduce((s, g) => s + g.remainingCount, 0);
          const hd = getMemberHealthDeclaration(state, m.id);
          const isActive =
            subscription &&
            (subscription.status === 'active' || subscription.status === 'cancellation_pending') &&
            subscription.paymentVerified;

          return (
            <div
              key={m.id}
              className="wt-card wt-card--clickable"
              onClick={() => openMemberCard(m)}
            >
              <div className="wt-row">
                <div>
                  <span className="wt-title" style={{ fontSize: 16 }}>
                    {m.name}
                  </span>
                  {hd?.hasFlags ? (
                    <span className="wt-chip wt-chip--danger" style={{ marginRight: 6 }}>
                      <AlertTriangle size={11} /> דגל בריאות
                    </span>
                  ) : null}
                </div>
                {m.role !== 'member' ? (
                  <span className="wt-chip wt-chip--navy">
                    {m.role === 'admin' ? 'מנהל' : 'מאמן'}
                  </span>
                ) : isActive ? (
                  <span className="wt-chip wt-chip--ok">פעיל</span>
                ) : shishi > 0 || trial > 0 ? (
                  <span className="wt-chip wt-chip--coral">
                    {shishi > 0 ? `${shishi} מתנות שישיטרייל` : 'ניסיון · מתנה'}
                  </span>
                ) : (
                  <span className="wt-chip wt-chip--danger">נעול / פג תוקף</span>
                )}
              </div>
              <div className="wt-meta">
                {m.email} ·{' '}
                <span dir="ltr">
                  {m.phone && !m.phone.startsWith('pending-') ? m.phone : 'טלפון טרם הוזן'}
                </span>
              </div>
              <div className="wt-meta">
                {m.role === 'admin'
                  ? 'צוות המועדון · מנהל מערכת'
                  : m.role === 'trainer'
                    ? 'צוות המועדון · מאמן'
                    : plan
                      ? `${plan.name}${subscription?.nextChargeDate ? ` · חידוש ${subscription.nextChargeDate}` : ''}`
                      : 'ללא מנוי חודשי'}
              </div>
            </div>
          );
        })}
      </div>

      {/* FULL MEMBER CARD MODAL (Missing Screen from Spec Section 4 — Admin Only!) */}
      {selectedMember ? (
        <div className="wt-modal-backdrop" onClick={() => setSelectedMemberId(null)}>
          <div className="wt-modal" style={{ maxWidth: 580 }} onClick={(e) => e.stopPropagation()}>
            <div className="wt-row" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <UserCog size={20} color="#E4705A" />
                <span className="wt-title" style={{ fontSize: 20 }}>
                  כרטיס מתאמן · {selectedMember.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMemberId(null)}
                style={{ background: 'none', border: 0, color: 'var(--wt-text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Full Registration Profile Details (Admin Only) */}
            <div className="wt-card">
              <div className="wt-row" style={{ marginBottom: 8 }}>
                <span className="wt-title" style={{ fontSize: 15 }}>
                  פרטי רישום מתאמן
                </span>
                {selectedMember.profileCompleted ? (
                  <span className="wt-chip wt-chip--ok">הושלם ✓</span>
                ) : selectedMember.role === 'member' ? (
                  <span className="wt-chip wt-chip--warn">טרם הושלם</span>
                ) : null}
              </div>
              <div
                className="wt-meta"
                style={{
                  color: 'var(--wt-text)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '6px 14px',
                  marginTop: 4,
                }}
              >
                <div>
                  שם פרטי: <strong>{selectedMember.firstName || '—'}</strong>
                </div>
                <div>
                  שם משפחה: <strong>{selectedMember.lastName || '—'}</strong>
                </div>
                <div>
                  ת״ז: <strong dir="ltr">{selectedMember.nationalId || '—'}</strong>
                </div>
                <div>
                  תאריך לידה: <strong dir="ltr">{selectedMember.birthDate || '—'}</strong>
                </div>
                <div>
                  מגדר: <strong>{getGenderLabel(selectedMember.gender)}</strong>
                </div>
                <div>
                  מידת חולצה: <strong>{selectedMember.shirtSize || '—'}</strong>
                </div>
                <div>
                  כתובת: <strong>{selectedMember.address || '—'}</strong>
                </div>
                <div>
                  עיר: <strong>{selectedMember.city || '—'}</strong>
                </div>
              </div>
            </div>

            {/* Health Declaration (ADMIN ONLY + logged to audit_log) */}
            <div
              className="wt-card"
              style={{
                borderColor: selectedHd?.hasFlags ? '#b42318' : 'var(--wt-coral-border)',
                background: selectedHd?.hasFlags ? 'var(--wt-danger-bg)' : undefined,
              }}
            >
              <div className="wt-row">
                <span className="wt-title" style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <HeartPulse size={16} color={selectedHd?.hasFlags ? '#b42318' : '#E4705A'} />
                  הצהרת בריאות (גלוי למנהלת בלבד · נרשם ביומן)
                </span>
                {selectedHd?.hasFlags ? (
                  <span className="wt-chip wt-chip--danger">דגל רפואי</span>
                ) : selectedHd ? (
                  <span className="wt-chip wt-chip--ok">תקינה</span>
                ) : (
                  <span className="wt-chip wt-chip--warn">חסרה</span>
                )}
              </div>

              {selectedHd ? (
                <div className="wt-meta" style={{ color: 'var(--wt-text)', marginTop: 8 }}>
                  {selectedHd.answers.responses && selectedHd.answers.responses.length > 0 ? (
                    selectedHd.answers.responses.map((r) => (
                      <div key={r.questionId} style={{ marginBottom: 4 }}>
                        • {r.questionText}:{' '}
                        <strong style={{ color: r.answer ? '#b42318' : undefined }}>
                          {r.answer ? 'כן ⚠️' : 'לא'}
                        </strong>
                      </div>
                    ))
                  ) : (
                    <>
                      <div>• מגבלה רפואית: <strong>{selectedHd.answers.medicalCondition ? 'כן ⚠️' : 'לא'}</strong></div>
                      <div>• תרופות קבועות: <strong>{selectedHd.answers.regularMedication ? 'כן ⚠️' : 'לא'}</strong></div>
                      <div>• כאב חזה / סחרחורת: <strong>{selectedHd.answers.chestPainOrDizziness ? 'כן ⚠️' : 'לא'}</strong></div>
                    </>
                  )}
                  {selectedHd.answers.notes ? (
                    <div style={{ marginTop: 6 }}>
                      • הערת מתאמן: <strong>{selectedHd.answers.notes}</strong>
                    </div>
                  ) : null}
                  <div style={{ marginTop: 6, fontSize: 12, color: 'var(--wt-text-muted)' }}>
                    נחתם ב-{new Date(selectedHd.declaredAt).toLocaleDateString('he-IL')} · בתוקף עד{' '}
                    {new Date(selectedHd.validUntil).toLocaleDateString('he-IL')}
                  </div>
                </div>
              ) : (
                <div className="wt-meta">המתאמן טרם מילא הצהרת בריאות.</div>
              )}
            </div>

            {/* Subscription & Gift Granting (for members only — staff don't need subscriptions) */}
            {selectedMember.role === 'member' ? (
              <div className="wt-card">
                <div className="wt-title" style={{ fontSize: 15 }}>
                  מנוי ומתנות פעילות
                </div>
                <div className="wt-meta">
                  מנוי: <strong>{selectedSub.plan?.name ?? 'אין'}</strong> (
                  {selectedSub.subscription?.status ?? 'ללא'})
                </div>
                {selectedGifts.map((g) => (
                  <div key={g.id} className="wt-meta">
                    🎁 {g.label} — <strong>נותרו {g.remainingCount}/{g.totalCount}</strong>
                  </div>
                ))}

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  <button
                    type="button"
                    className="wt-btn wt-btn--sm"
                    onClick={() =>
                      grantMemberGift({
                        memberId: selectedMember.id,
                        sourceType: 'admin_trial_gift',
                        label: 'אימון ניסיון במתנה (מנהלת)',
                        count: 1,
                        validDays: 30,
                      })
                    }
                  >
                    <Gift size={14} />
                    הענקת אימון ניסיון במתנה (גלוי למנהלת בלבד)
                  </button>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      className="wt-input"
                      style={{ width: 64, minHeight: 38, padding: '4px 8px' }}
                      value={giftCount}
                      onChange={(e) => setGiftCount(e.target.value)}
                    />
                    <button
                      type="button"
                      className="wt-btn wt-btn--outline wt-btn--sm"
                      onClick={() =>
                        grantMemberGift({
                          memberId: selectedMember.id,
                          sourceType: 'premium_event',
                          label: `${Number(giftCount) || 5} מתנות שישיטרייל (הענקת מנהלת)`,
                          count: Math.max(1, Number(giftCount) || 5),
                          validDays: 90,
                        })
                      }
                    >
                      הענק מתנות שישיטרייל
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Edit Name / Email / Phone / Role (Audit Logged) */}
            <div className="wt-card">
              <div className="wt-title" style={{ fontSize: 15 }}>
                עריכת שם תצוגה, פרטים ותפקיד
              </div>
              <label className="wt-label" htmlFor="ed-name">
                שם תצוגה (שם מלא)
              </label>
              <input
                id="ed-name"
                className="wt-input"
                placeholder="למשל: עטי פריש"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
              <label className="wt-label" htmlFor="ed-mail">
                כתובת מייל
              </label>
              <input
                id="ed-mail"
                className="wt-input"
                dir="ltr"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
              />
              <label className="wt-label" htmlFor="ed-phone">
                מספר טלפון (שינוי טלפון מבוצע רק דרך מנהלת ונרשם ביומן)
              </label>
              <input
                id="ed-phone"
                className="wt-input"
                dir="ltr"
                placeholder="052-0000000"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
              />
              <label className="wt-label" htmlFor="ed-role">
                תפקיד במערכת
              </label>
              <select
                id="ed-role"
                className="wt-select"
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as MemberRole)}
              >
                <option value="member">מתאמן</option>
                <option value="trainer">מאמן (נוכחות בלבד, ללא הצהרות בריאות ותשלומים)</option>
                <option value="admin">מנהל (גישה מלאה)</option>
              </select>

              <button
                type="button"
                className="wt-btn"
                style={{ marginTop: 14 }}
                onClick={() => {
                  updateMemberAdmin(selectedMember.id, {
                    name: editName.trim() || selectedMember.name,
                    email: editEmail.trim().toLowerCase(),
                    phone: editPhone.trim() || selectedMember.phone,
                    role: editRole,
                  });
                  setSelectedMemberId(null);
                }}
              >
                <ShieldCheck size={16} />
                שמירת שינויים בכרטיס
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
