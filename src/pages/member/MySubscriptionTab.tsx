import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Gift,
  HeartPulse,
  Lock,
  Receipt,
  XCircle,
} from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import {
  getCancelCutoffInfo,
  getMemberHealthDeclaration,
  getMemberLatestSubscription,
  getMemberShishiTrailGifts,
  getMemberTrialGifts,
  isHealthDeclarationValid,
} from '../../services/wetrailEngine';
import {
  formatDateFull,
  formatDateShort,
  formatTime,
  getEndOfCurrentCalendarMonth,
} from '../../utils/formatters';

interface Props {
  onGoToPlans: () => void;
  onOpenHealthRenewal: () => void;
}

export const MySubscriptionTab: React.FC<Props> = ({ onGoToPlans, onOpenHealthRenewal }) => {
  const { state, currentUser, cancelBooking, requestSubscriptionCancel } = useWeTrail();
  const [showCancelSubModal, setShowCancelSubModal] = useState(false);

  if (!currentUser) return null;

  const { subscription, plan } = getMemberLatestSubscription(state, currentUser.id);
  const shishiGifts = getMemberShishiTrailGifts(state, currentUser.id);
  const trialGifts = getMemberTrialGifts(state, currentUser.id);
  const healthDecl = getMemberHealthDeclaration(state, currentUser.id);
  const healthValid = isHealthDeclarationValid(state, currentUser.id);

  const nowMs = Date.now();
  const upcomingBookings = state.bookings
    .filter((b) => b.memberId === currentUser.id && b.status === 'booked')
    .map((b) => ({ booking: b, cls: state.classes.find((c) => c.id === b.classId) }))
    .filter((x) => x.cls && x.cls.status === 'scheduled' && new Date(x.cls.endsAt).getTime() >= nowMs)
    .sort(
      (a, b) => new Date(a.cls!.startsAt).getTime() - new Date(b.cls!.startsAt).getTime()
    );

  const myPayments = state.payments
    .filter((p) => p.memberId === currentUser.id)
    .sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());

  const endOfMonth = getEndOfCurrentCalendarMonth();

  return (
    <div>
      {/* Main Subscription Card (Screen 4) */}
      <div className="wt-sec">מצב המנוי שלי</div>
      {subscription && plan && subscription.paymentVerified && subscription.status !== 'expired' && subscription.status !== 'cancelled' ? (
        <div className="wt-card wt-card--coral">
          <div className="wt-row">
            <span className="wt-title" style={{ fontSize: 20 }}>
              {plan.name}
            </span>
            <span className="wt-chip wt-chip--navy">
              {subscription.status === 'cancellation_pending' ? 'ביטול ממתין לסוף חודש' : 'פעיל · מאומת UPay'}
            </span>
          </div>
          <div className="wt-meta" style={{ fontSize: 14, marginTop: 8 }}>
            {plan.type === 'monthly_limited'
              ? `נוצלו ${subscription.monthlyUsedCount ?? 0} מתוך ${plan.classesPerMonth ?? 4} כניסות החודש`
              : plan.type === 'punch_card'
                ? `נותרו ${subscription.punchesRemaining ?? 0} כניסות בכרטיסייה`
                : 'כניסה חופשית לאימוני המועדון ולשישיטרייל'}
            {subscription.status === 'cancellation_pending' && subscription.endsAt
              ? ` · פעיל עד ${subscription.endsAt}`
              : subscription.nextChargeDate
                ? ` · חידוש הבא: ${subscription.nextChargeDate}`
                : ''}
          </div>
        </div>
      ) : (
        <div className="wt-card wt-card--locked">
          <div className="wt-row">
            <span className="wt-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Lock size={17} color="#E4705A" />
              {subscription?.status === 'expired' ? 'המנוי פג תוקף' : 'אין מנוי חודשי פעיל'}
            </span>
            <span className="wt-chip wt-chip--danger">נעול</span>
          </div>
          <div className="wt-meta">
            {subscription?.status === 'expired'
              ? 'החיוב האחרון ב-UPay לא עבר. לחידוש הגישה למיקומים, Waze ו-GPX יש להסדיר תשלום.'
              : 'לצפייה בנקודות מפגש, ניווט Waze והרשמה לאימונים נדרש מנוי מאושר ב-UPay או מתנות שישיטרייל.'}
          </div>
          <button type="button" className="wt-btn" style={{ marginTop: 12 }} onClick={onGoToPlans}>
            לבחירת מסלול ותשלום ב-UPay
          </button>
        </div>
      )}

      {/* ShishiTrail & Trial Gifts Card */}
      {shishiGifts.length > 0 || trialGifts.length > 0 ? (
        <div className="wt-card wt-card--navy">
          <div className="wt-row">
            <span className="wt-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Gift size={18} color="#E4705A" />
              המתנות והזכאויות שלי
            </span>
            <span className="wt-chip wt-chip--coral">פעיל</span>
          </div>
          {[...shishiGifts, ...trialGifts].map((g) => (
            <div
              key={g.id}
              style={{
                marginTop: 10,
                paddingTop: 10,
                borderTop: '1px solid rgba(255,255,255,0.12)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{g.label}</div>
                {g.validUntil ? (
                  <div className="wt-meta">בתוקף עד {formatDateShort(g.validUntil)}</div>
                ) : null}
              </div>
              <span className="wt-chip wt-chip--coral">
                נותרו {g.remainingCount}/{g.totalCount}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {/* Health Declaration Status */}
      <div className="wt-card">
        <div className="wt-row">
          <span className="wt-title" style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <HeartPulse size={16} color="#E4705A" />
            הצהרת בריאות שנתית
          </span>
          {healthValid ? (
            <span className="wt-chip wt-chip--ok">
              <CheckCircle2 size={12} /> בתוקף
            </span>
          ) : (
            <span className="wt-chip wt-chip--danger">
              <AlertTriangle size={12} /> נדרש חידוש
            </span>
          )}
        </div>
        <div className="wt-meta">
          {healthDecl
            ? `בתוקף עד ${new Date(healthDecl.validUntil).toLocaleDateString('he-IL')}`
            : 'טרם מולאה הצהרת בריאות'}
        </div>
        {!healthValid ? (
          <button
            type="button"
            className="wt-btn"
            style={{ marginTop: 10, minHeight: 42, fontSize: 14 }}
            onClick={onOpenHealthRenewal}
          >
            מילוי / חידוש הצהרת בריאות
          </button>
        ) : null}
      </div>

      {/* Upcoming Classes */}
      <div className="wt-sec">האימונים והאירועים שלי ({upcomingBookings.length})</div>
      {upcomingBookings.length === 0 ? (
        <div className="wt-card">
          <div className="wt-meta" style={{ margin: 0 }}>
            עדיין לא נרשמת לאימונים קרובים. אפשר להירשם מלשונית "לוח אימונים" או "שישיטרייל ואירועים".
          </div>
        </div>
      ) : (
        upcomingBookings.map(({ booking, cls }) => {
          const cutoff = getCancelCutoffInfo(state, cls!);
          return (
            <div key={booking.id} className="wt-card">
              <div className="wt-row">
                <span className="wt-title" style={{ fontSize: 16 }}>
                  {cls!.title}
                </span>
                <span className="wt-chip wt-chip--ok">רשום</span>
              </div>
              <div className="wt-meta">
                {formatDateFull(cls!.startsAt)} · {formatTime(cls!.startsAt)} · {cls!.meetingPoint}
              </div>
              <button
                type="button"
                className="wt-btn wt-btn--outline"
                style={{ marginTop: 12, minHeight: 42, fontSize: 14 }}
                onClick={() => cancelBooking(booking.id)}
              >
                {cutoff.isLate ? 'ביטול הרשמה (איחור)' : 'ביטול הרשמה'}
              </button>
            </div>
          );
        })
      )}

      {/* Receipts */}
      <div className="wt-sec">תשלומים וקבלות (UPay)</div>
      {myPayments.length === 0 ? (
        <div className="wt-card">
          <div className="wt-meta" style={{ margin: 0 }}>
            אין עדיין תשלומים מאומתים בחשבונך.
          </div>
        </div>
      ) : (
        myPayments.map((p) => (
          <div key={p.id} className="wt-card">
            <div className="wt-row">
              <div>
                <div className="wt-title" style={{ fontSize: 15 }}>
                  {p.productLabel}
                </div>
                <div className="wt-meta">
                  {new Date(p.receivedAt).toLocaleDateString('he-IL')} · ₪{p.amount}
                  {p.last4 ? ` · ****${p.last4}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                <span className={`wt-chip ${p.status === 'failed' ? 'wt-chip--danger' : 'wt-chip--ok'}`}>
                  {p.status === 'failed' ? 'חיוב נכשל' : 'אומת ב-UPay'}
                </span>
                {p.receiptUrl ? (
                  <a
                    href={p.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      fontSize: 12,
                      textDecoration: 'underline',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Receipt size={12} /> קבלה <ExternalLink size={11} />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        ))
      )}

      {/* Cancel Monthly Subscription CTA */}
      {subscription &&
      plan &&
      plan.type.startsWith('monthly') &&
      subscription.status === 'active' &&
      subscription.paymentVerified ? (
        <div style={{ marginTop: 18 }}>
          <button
            type="button"
            className="wt-btn wt-btn--danger"
            style={{ minHeight: 44, fontSize: 14 }}
            onClick={() => setShowCancelSubModal(true)}
          >
            <XCircle size={16} />
            בקשה לביטול מנוי חודשי
          </button>
        </div>
      ) : null}

      {/* Cancel Subscription Confirmation Modal (Missing Screen from Spec Section 4) */}
      {showCancelSubModal && subscription ? (
        <div className="wt-modal-backdrop" onClick={() => setShowCancelSubModal(false)}>
          <div className="wt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wt-title" style={{ fontSize: 20 }}>
              בקשת ביטול מנוי
            </div>
            <p className="wt-meta" style={{ fontSize: 14, marginTop: 10 }}>
              לפי תקנון המועדון, ביטול מנוי נכנס לתוקף ביום האחרון של החודש הקלנדרי הנוכחי (
              <strong>{endOfMonth}</strong>).
              <br />
              עד אז המנוי שלך נשאר פעיל במלואו, ולאחר מכן לא יחודש. במקביל תיפתח משימה אוטומטית
              למנהלת לעצירת הוראת הקבע ב-UPay.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button
                type="button"
                className="wt-btn wt-btn--danger"
                onClick={() => {
                  requestSubscriptionCancel(subscription.id);
                  setShowCancelSubModal(false);
                }}
              >
                אישור בקשת ביטול
              </button>
              <button
                type="button"
                className="wt-btn wt-btn--outline"
                onClick={() => setShowCancelSubModal(false)}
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
