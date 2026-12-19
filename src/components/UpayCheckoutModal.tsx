import React, { useState } from 'react';
import { CheckCircle2, CreditCard, ExternalLink, Lock, ShieldCheck, X } from 'lucide-react';
import { useWeTrail } from '../context/WeTrailContext';
import { normalizeExternalUrl } from '../utils/formatters';

export interface UpayCheckoutRequest {
  title: string;
  amount: number;
  upayUrl: string;
  productCode: string;
  planId?: string;
  classId?: string;
  shishitrailGifts?: number;
}

interface Props {
  request: UpayCheckoutRequest | null;
  onClose: () => void;
}

export const UpayCheckoutModal: React.FC<Props> = ({ request, onClose }) => {
  const { currentUser, simulateUpayWebhook } = useWeTrail();
  const [step, setStep] = useState<'ready' | 'processing' | 'done'>('ready');
  const [last4, setLast4] = useState('4821');

  if (!request || !currentUser) return null;

  const handleSimulatePayment = () => {
    setStep('processing');
    window.setTimeout(() => {
      simulateUpayWebhook({
        memberId: currentUser.id,
        productCode: request.productCode,
        amount: request.amount,
        productLabel: request.title,
        planId: request.planId,
        classId: request.classId,
        last4: last4.slice(-4) || '4821',
      });
      setStep('done');
    }, 650);
  };

  return (
    <div className="wt-modal-backdrop" onClick={onClose}>
      <div className="wt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="wt-row" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CreditCard size={20} color="#E4705A" />
            <span className="wt-title">תשלום מאובטח · UPay</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירה"
            style={{ background: 'none', border: 0, color: 'var(--wt-text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        {step === 'done' ? (
          <div style={{ textAlign: 'center', padding: '16px 4px' }}>
            <CheckCircle2 size={52} color="#146c43" style={{ margin: '0 auto 10px' }} />
            <div className="wt-title" style={{ fontSize: 20 }}>
              התשלום אומת אוטומטית מול UPay!
            </div>
            <p className="wt-meta" style={{ fontSize: 14, marginTop: 8 }}>
              המערכת קיבלה את אישור ה-Webhook מ-UPay ופתחה מיד את הגישה שלך לכל הפרטים,
              נקודות המפגש, ניווט Waze וקובצי ה-GPX.
            </p>
            {request.shishitrailGifts && request.shishitrailGifts > 0 ? (
              <div
                className="wt-card wt-card--coral"
                style={{ marginTop: 14, textAlign: 'center', fontWeight: 800 }}
              >
                🎁 נוספו לחשבונך {request.shishitrailGifts} אירועי שישיטרייל במתנה!
              </div>
            ) : null}
            <button type="button" className="wt-btn" style={{ marginTop: 16 }} onClick={onClose}>
              מעבר לאפליקציה (הגישה פתוחה!)
            </button>
          </div>
        ) : (
          <>
            <div className="wt-card" style={{ marginBottom: 14 }}>
              <div className="wt-row">
                <span className="wt-title">{request.title}</span>
                <span className="wt-time">₪{request.amount}</span>
              </div>
              <div className="wt-meta">
                מזהה לקוח לסגירת מעגל אוטומטית: <strong>{currentUser.email}</strong> ·{' '}
                <strong>{currentUser.phone}</strong>
              </div>
              <div className="wt-meta">
                קוד מוצר UPay: <code>{request.productCode}</code>
              </div>
              {request.shishitrailGifts && request.shishitrailGifts > 0 ? (
                <div style={{ marginTop: 8 }}>
                  <span className="wt-chip wt-chip--coral">
                    🎁 כולל {request.shishitrailGifts} אירועי שישיטרייל במתנה
                  </span>
                </div>
              ) : null}
            </div>

            <div className="wt-card" style={{ background: 'var(--wt-surface-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14 }}>
                <Lock size={16} color="#E4705A" />
                סגירת מעגל אוטומטית (ללא אישור ידני)
              </div>
              <p className="wt-meta" style={{ marginTop: 6 }}>
                בגרסה החיה הכפתור פותח את דף הסליקה של <strong>UPay</strong>. מיד עם אישור העסקה,
                UPay שולח Webhook מאומת ל-Supabase והאפליקציה נפתחת עבורך אוטומטית תוך שניות.
              </p>

              <label className="wt-label" htmlFor="sim-last4">
                4 ספרות אחרונות לסימולציית UPay (דמו)
              </label>
              <input
                id="sim-last4"
                className="wt-input"
                maxLength={4}
                value={last4}
                onChange={(e) => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                dir="ltr"
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                className="wt-btn"
                disabled={step === 'processing'}
                onClick={handleSimulatePayment}
              >
                <ShieldCheck size={18} />
                {step === 'processing'
                  ? 'מאמת תשלום מול UPay Webhook...'
                  : 'בצע תשלום ודמה אישור UPay אוטומטי'}
              </button>
              {normalizeExternalUrl(request.upayUrl) ? (
                <a
                  href={normalizeExternalUrl(request.upayUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wt-btn wt-btn--outline"
                  style={{ minHeight: 44, fontSize: 14 }}
                >
                  <ExternalLink size={16} />
                  פתיחת קישור דף התשלום החיצוני ב-UPay
                </a>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
