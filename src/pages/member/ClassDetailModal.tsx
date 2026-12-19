import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Gift,
  Lock,
  Map,
  MapPin,
  Mountain,
  Navigation,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import type { SafeClassView } from '../../types/wetrail';
import { useWeTrail } from '../../context/WeTrailContext';
import { getCancelCutoffInfo, getMemberShishiTrailGifts } from '../../services/wetrailEngine';
import {
  buildWazeNavigationUrl,
  downloadGpxFile,
  formatDateFull,
  formatDateShort,
  formatTime,
  getClassKindLabel,
  isMultiDay,
  normalizeExternalUrl,
} from '../../utils/formatters';
import type { UpayCheckoutRequest } from '../../components/UpayCheckoutModal';

interface Props {
  cls: SafeClassView | null;
  onClose: () => void;
  onStartUpayCheckout: (req: UpayCheckoutRequest) => void;
  onGoToPlans: () => void;
}

export const ClassDetailModal: React.FC<Props> = ({
  cls,
  onClose,
  onStartUpayCheckout,
  onGoToPlans,
}) => {
  const { state, currentUser, bookClass, cancelBooking, showToast } = useWeTrail();

  if (!cls || !currentUser) return null;

  const isFull = cls.bookedCount >= cls.capacity;
  const isBooked = cls.userBooking?.status === 'booked' || cls.userBooking?.status === 'attended';
  const multiDay = isMultiDay(cls.startsAt, cls.endsAt);
  const cutoff = getCancelCutoffInfo(state, cls);
  const shishiGifts = getMemberShishiTrailGifts(state, currentUser.id);
  const shishiTotal = shishiGifts.reduce((s, g) => s + g.remainingCount, 0);

  const handleBook = () => {
    const res = bookClass(cls.id);
    if (!res.ok) {
      showToast(res.message);
    }
  };

  const handleCancel = () => {
    if (!cls.userBooking) return;
    cancelBooking(cls.userBooking.id);
  };

  const handlePayEvent = () => {
    const amount = cls.priceForMe ?? cls.priceRegular ?? 0;
    const isMemberPrice = cls.priceMember != null && amount === cls.priceMember;
    onStartUpayCheckout({
      title: cls.title,
      amount,
      upayUrl: (isMemberPrice ? cls.upayUrlMember : cls.upayUrlRegular) || cls.landingUrl || '#',
      productCode:
        (isMemberPrice ? cls.upayProductCodeMember : cls.upayProductCodeRegular) ||
        `UPAY-EVENT-${cls.id}`,
      classId: cls.id,
      shishitrailGifts: cls.grantsShishitrailCount,
    });
  };

  return (
    <div className="wt-modal-backdrop" onClick={onClose}>
      <div
        className="wt-modal"
        style={{
          padding: 0,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '92dvh',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header (Screens 2, 19, 20) */}
        <div
          style={{
            background: '#110840',
            color: '#fff',
            padding: '18px 18px 16px',
            position: 'relative',
            flexShrink: 0,
          }}
        >
          <div className="wt-row" style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="wt-chip wt-chip--coral">{getClassKindLabel(cls.kind)}</span>
              {cls.grantsShishitrailCount > 0 ? (
                <span className="wt-chip" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
                  <Gift size={12} />
                  כולל {cls.grantsShishitrailCount} שישיטרייל במתנה
                </span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="סגירה"
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: 0,
                color: '#fff',
                borderRadius: 999,
                width: 34,
                height: 34,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>
          </div>

          <h2 className="wt-h1" style={{ fontSize: 22 }}>
            {cls.title}
          </h2>
          <div style={{ color: '#CFCBEA', fontSize: 14, marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={14} />
            {multiDay
              ? `${formatDateShort(cls.startsAt)} – ${formatDateShort(cls.endsAt)} · אירוע רב-יומי`
              : `${formatDateFull(cls.startsAt)} · ${formatTime(cls.startsAt)}–${formatTime(cls.endsAt)}`}
          </div>
        </div>

        <div
          style={{
            padding: 16,
            flex: '1 1 auto',
            minHeight: 0,
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {cls.coverImageUrl ? (
            <img src={cls.coverImageUrl} alt={cls.title} className="wt-cover" />
          ) : null}

          {cls.description ? (
            <div className="wt-card">
              <div className="wt-title" style={{ fontSize: 15 }}>
                על ה{cls.kind === 'regular' ? 'אימון' : 'אירוע'}
              </div>
              <div className="wt-meta" style={{ fontSize: 14 }}>
                {cls.description}
              </div>
            </div>
          ) : null}

          {/* GATED LOGISTICS: Meeting Point + Waze (GPX lives exclusively under each Route Group below!) */}
          <div className="wt-card">
            <div className="wt-row" style={{ marginBottom: 8 }}>
              <span className="wt-title" style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={16} color="#E4705A" />
                נקודת מפגש וניווט (Waze)
              </span>
              {cls.isEntitled && cls.isLocationReleased ? (
                <span className="wt-chip wt-chip--ok">פתוח למנויים/זכאים</span>
              ) : (
                <span className="wt-chip wt-chip--warn">
                  <Lock size={12} /> נעול
                </span>
              )}
            </div>

            {cls.isEntitled && cls.isLocationReleased && (cls.meetingPoint || cls.wazeUrl) ? (
              <>
                <div className="wt-row" style={{ marginTop: 8, flexWrap: 'wrap' }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    {cls.meetingPoint || 'נקודת מפגש (לחיצה לניווט)'}
                  </div>
                  {(() => {
                    const navHref = buildWazeNavigationUrl(cls.wazeUrl, cls.meetingPoint);
                    return navHref ? (
                      <a
                        href={navHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="wt-btn wt-btn--outline wt-btn--sm"
                      >
                        <Navigation size={14} />
                        ניווט ב-Waze
                      </a>
                    ) : null;
                  })()}
                </div>

                {/* Only show legacy standalone gpxFiles if there are NO structured routeGroups */}
                {cls.gpxFiles.length > 0 && (!cls.routeGroups || cls.routeGroups.length === 0) ? (
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--wt-border)' }}>
                    <div className="wt-meta" style={{ marginTop: 0, marginBottom: 8, fontWeight: 700 }}>
                      קובצי מסלול (GPX) להורדה:
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {cls.gpxFiles.map((gpx) => (
                        <button
                          key={gpx.id}
                          type="button"
                          className="wt-btn wt-btn--outline wt-btn--sm"
                          style={{ justifyContent: 'space-between', width: '100%' }}
                          onClick={() => {
                            downloadGpxFile(gpx);
                            showToast(`ירד קובץ המסלול ${gpx.name}`);
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <Download size={14} />
                            {gpx.name}
                          </span>
                          {gpx.distanceKm ? <span>{gpx.distanceKm} ק״מ</span> : null}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            ) : !cls.isLocationReleased && cls.isEntitled ? (
              <div className="wt-locked-box">
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  המיקום, ה-Waze וקובץ ה-GPX ייחשפו כאן בקרוב
                </div>
                <div className="wt-meta" style={{ margin: 0 }}>
                  הנהלת המועדון תזמנה את חשיפת המיקום ל-
                  {cls.locationVisibleAt
                    ? `${formatDateFull(cls.locationVisibleAt)} ב-${formatTime(cls.locationVisibleAt)}`
                    : 'סמוך לאירוע'}
                  .
                </div>
              </div>
            ) : (
              <div className="wt-locked-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
                  <Lock size={16} color="#E4705A" />
                  פרטי המיקום, ניווט Waze וקובצי GPX נעולים
                </div>
                <div className="wt-meta" style={{ margin: 0 }}>
                  {cls.lockReason ||
                    'החשיפה לנקודת המפגש, Waze והרשמה נפתחת אוטומטית מיד עם אישור תשלום ב-UPay.'}
                </div>
              </div>
            )}
          </div>

          {/* 3 Distance Route Groups (קבוצת FASTTREKKING | אמצע | ארוכה) */}
          {cls.routeGroups && cls.routeGroups.some((rg) => rg.distanceKm || rg.elevationGainM || rg.allTrailsUrl || rg.gpxUrl || rg.gpxFileName) ? (
            <div className="wt-card">
              <div className="wt-row" style={{ marginBottom: 10 }}>
                <span className="wt-title" style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Mountain size={16} color="#E4705A" />
                  מסלולים לפי קבוצות מרחק
                </span>
                {!cls.isEntitled || !cls.isLocationReleased ? (
                  <span className="wt-chip wt-chip--warn">
                    <Lock size={11} /> קישורים נעולים
                  </span>
                ) : null}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {cls.routeGroups
                  .filter((rg) => rg.distanceKm || rg.elevationGainM || rg.allTrailsUrl || rg.gpxUrl || rg.gpxFileName)
                  .map((rg) => (
                    <div
                      key={rg.id}
                      style={{
                        padding: 12,
                        borderRadius: 14,
                        background: 'var(--wt-surface-subtle)',
                        border: '1px solid var(--wt-border)',
                      }}
                    >
                      <div className="wt-row">
                        <span style={{ fontWeight: 800, fontSize: 15 }}>{rg.label}</span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {rg.distanceKm ? (
                            <span className="wt-chip wt-chip--coral">{rg.distanceKm} ק״מ</span>
                          ) : null}
                          {rg.elevationGainM ? (
                            <span className="wt-chip wt-chip--info">↗ {rg.elevationGainM} מ׳</span>
                          ) : null}
                        </div>
                      </div>

                      {cls.isEntitled && cls.isLocationReleased ? (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                          {normalizeExternalUrl(rg.allTrailsUrl) ? (
                            <a
                              href={normalizeExternalUrl(rg.allTrailsUrl)!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="wt-btn wt-btn--outline wt-btn--sm"
                            >
                              <Map size={13} />
                              פרופיל ב-AllTrails
                            </a>
                          ) : null}
                          {normalizeExternalUrl(rg.gpxUrl) ? (
                            <a
                              href={normalizeExternalUrl(rg.gpxUrl)!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="wt-btn wt-btn--outline wt-btn--sm"
                            >
                              <Download size={13} />
                              קישור GPX
                            </a>
                          ) : rg.gpxFileName && rg.gpxContent ? (
                            <button
                              type="button"
                              className="wt-btn wt-btn--outline wt-btn--sm"
                              onClick={() => {
                                downloadGpxFile({
                                  id: rg.id,
                                  name: rg.gpxFileName!,
                                  content: rg.gpxContent!,
                                });
                                showToast(`ירד קובץ המסלול ${rg.gpxFileName}`);
                              }}
                            >
                              <Download size={13} />
                              הורדת GPX ({rg.gpxFileName})
                            </button>
                          ) : null}
                        </div>
                      ) : (
                        <div className="wt-meta" style={{ marginTop: 6, fontSize: 12 }}>
                          🔒 קישור AllTrails והורדת GPX נפתחים אוטומטית לזכאים באפליקציה.
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          ) : null}

          {/* Capacity & Coach (numbers only for members, per Spec Section 7.9) */}
          <div className="wt-card">
            <div className="wt-row">
              <span className="wt-title" style={{ fontSize: 16, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Users size={16} color="#E4705A" />
                רשומים {cls.bookedCount}/{cls.capacity}
              </span>
              {isFull ? <span className="wt-chip wt-chip--danger">אימון מלא</span> : null}
            </div>
            <div className="wt-meta">מאמנים: {cls.trainerName}</div>
          </div>

          {/* Pricing card for Premium Events (Screen 20) */}
          {cls.kind === 'premium_event' && cls.pricingMode === 'paid_for_all' ? (
            <div className="wt-card">
              <div className="wt-title" style={{ fontSize: 15 }}>
                המחיר שלך
              </div>
              <div className="wt-row" style={{ marginTop: 6 }}>
                <span className="wt-time">₪{cls.priceForMe ?? cls.priceRegular}</span>
                {cls.priceMember != null && cls.priceForMe === cls.priceMember ? (
                  <span className="wt-chip wt-chip--coral">מחיר מנוי מיוחד</span>
                ) : (
                  <span className="wt-chip">מחיר רגיל</span>
                )}
              </div>
              {cls.priceRegular != null && cls.priceMember != null ? (
                <div className="wt-meta">
                  מחיר רגיל: ₪{cls.priceRegular} · מחיר מנוי פעיל: ₪{cls.priceMember}
                </div>
              ) : null}
              {cls.grantsShishitrailCount > 0 ? (
                <div className="wt-meta" style={{ color: 'var(--wt-text)', fontWeight: 700, marginTop: 6 }}>
                  🎁 רכישת האירוע מעניקה לך מיד {cls.grantsShishitrailCount} אירועי שישיטרייל במתנה!
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Cancellation Policy */}
          <div className="wt-card">
            <div className="wt-title" style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldAlert size={15} color="#E4705A" />
              מדיניות ביטול
            </div>
            <div className="wt-meta">{cutoff.policyText}</div>
          </div>
        </div>

        {/* Sticky Footer CTA — always pinned and visible on iOS/Android */}
        <div
          style={{
            flexShrink: 0,
            padding: '12px 16px calc(16px + env(safe-area-inset-bottom))',
            borderTop: '1px solid var(--wt-coral-border)',
            background: 'var(--wt-bg)',
          }}
        >
          {cls.status === 'cancelled' ? (
            <button type="button" className="wt-btn" disabled>
              אימון זה בוטל על ידי המועדון
            </button>
          ) : cls.trainerId === currentUser.id || cls.trainerIds?.includes(currentUser.id) ? (
            <div
              style={{
                textAlign: 'center',
                padding: '10px 12px',
                borderRadius: 12,
                background: 'var(--wt-info-bg)',
                color: 'var(--wt-info-text)',
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              את/ה המאמן/ת המוביל/ה של אימון זה (נספר בדוח עבודה)
            </div>
          ) : isBooked ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  fontWeight: 800,
                  fontSize: 14,
                  color: 'var(--wt-ok-text)',
                }}
              >
                <CheckCircle2 size={16} />
                את/ה רשומ/ה ל{cls.kind === 'regular' ? 'אימון' : 'אירוע'} הזה!
              </div>
              <button type="button" className="wt-btn wt-btn--outline" onClick={handleCancel}>
                {cutoff.isLate ? 'ביטול הרשמה (איחור – פחות מהמועד הקובע)' : 'ביטול הרשמה'}
              </button>
            </div>
          ) : cls.kind === 'premium_event' && cls.registrationMode === 'external' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <a
                href={cls.landingUrl || '#'}
                target="_blank"
                rel="noreferrer"
                className="wt-btn"
              >
                <ExternalLink size={16} />
                להרשמה באתר WeTrail
              </a>
              <button
                type="button"
                className="wt-btn wt-btn--outline"
                style={{ minHeight: 42, fontSize: 13 }}
                onClick={handlePayEvent}
              >
                דמה אישור תשלום מ-UPay מדף הנחיתה (לקבלת {cls.grantsShishitrailCount} מתנות)
              </button>
            </div>
          ) : cls.kind === 'premium_event' && cls.pricingMode === 'paid_for_all' ? (
            <button type="button" className="wt-btn" disabled={isFull} onClick={handlePayEvent}>
              {isFull ? 'האירוע מלא' : `הרשמה ותשלום ב-UPay (₪${cls.priceForMe ?? cls.priceRegular})`}
            </button>
          ) : !cls.isEntitled ? (
            <button
              type="button"
              className="wt-btn"
              onClick={() => {
                onClose();
                onGoToPlans();
              }}
            >
              להצטרפות ורכישת מנוי ב-UPay (לפתיחת המיקום וההרשמה)
            </button>
          ) : (
            <button type="button" className="wt-btn" disabled={isFull} onClick={handleBook}>
              {isFull
                ? 'אימון מלא (אין רשימת המתנה)'
                : currentUser.role !== 'member'
                  ? 'הרשמה לאימון כמתאמן/ת (לא נספר בדוח עבודה)'
                  : cls.kind === 'shishitrail' && shishiTotal > 0
                    ? `הרשמה לשישיטרייל (יתרת מתנות: ${shishiTotal})`
                    : 'הרשמה לאימון'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
