import React, { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { Plan, PlanType } from '../../types/wetrail';
import { useWeTrail } from '../../context/WeTrailContext';
import { normalizeExternalUrl } from '../../utils/formatters';

interface Props {
  initialPlan: Plan | null;
  onClose: () => void;
}

const PLAN_TYPE_LABELS: Record<PlanType, string> = {
  monthly_unlimited: 'מנוי חודשי ללא הגבלה',
  monthly_limited: 'מנוי חודשי מוגבל (לפי כמות אימונים)',
  punch_card: 'כרטיסיית כניסות',
  single: 'אימון בודד / מוצר חד-פעמי',
};

export const PlanEditorModal: React.FC<Props> = ({ initialPlan, onClose }) => {
  const { savePlan, deletePlan, showToast } = useWeTrail();
  const [name, setName] = useState(initialPlan?.name ?? '');
  const [type, setType] = useState<PlanType>(initialPlan?.type ?? 'monthly_unlimited');
  const [price, setPrice] = useState(initialPlan ? String(initialPlan.price) : '');
  const [classesPerMonth, setClassesPerMonth] = useState(
    initialPlan?.classesPerMonth ? String(initialPlan.classesPerMonth) : '4'
  );
  const [punchCount, setPunchCount] = useState(
    initialPlan?.punchCount ? String(initialPlan.punchCount) : '8'
  );
  const [description, setDescription] = useState(initialPlan?.description ?? '');
  const [upayPaymentUrl, setUpayPaymentUrl] = useState(initialPlan?.upayPaymentUrl ?? '');
  const [upayProductCode, setUpayProductCode] = useState(initialPlan?.upayProductCode ?? '');
  const [active, setActive] = useState(initialPlan ? initialPlan.active : true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('נא להזין שם למנוי או למוצר');
      return;
    }
    const numPrice = Number(price);
    if (Number.isNaN(numPrice) || numPrice < 0) {
      showToast('נא להזין מחיר תקין בש״ח');
      return;
    }
    setSaving(true);
    await savePlan({
      id: initialPlan?.id,
      name: name.trim(),
      type,
      price: numPrice,
      classesPerMonth: type === 'monthly_limited' ? Number(classesPerMonth) || 4 : undefined,
      punchCount: type === 'punch_card' ? Number(punchCount) || 8 : undefined,
      description: description.trim(),
      upayPaymentUrl: normalizeExternalUrl(upayPaymentUrl) || upayPaymentUrl.trim(),
      upayProductCode: upayProductCode.trim(),
      active,
    });
    setSaving(false);
    onClose();
  };

  const handleDelete = async () => {
    if (!initialPlan) return;
    setSaving(true);
    await deletePlan(initialPlan.id);
    setSaving(false);
    onClose();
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
        <div
          style={{
            background: '#110840',
            color: '#fff',
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <h2 className="wt-h1" style={{ fontSize: 19, margin: 0 }}>
            {initialPlan ? `עריכת מנוי / מוצר · ${initialPlan.name}` : 'הוספת מנוי או מוצר חדש'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירה"
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: 0,
              color: '#fff',
              borderRadius: 999,
              width: 32,
              height: 32,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={17} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: 16,
            flex: '1 1 auto',
            minHeight: 0,
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          <label className="wt-label" htmlFor="plan-name">
            שם המנוי / המוצר (מופיע למתאמנים)
          </label>
          <input
            id="plan-name"
            className="wt-input"
            placeholder="למשל: הכול כלול, כרטיסיית 10 כניסות, אימון ניסיון..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="wt-grid-2">
            <div>
              <label className="wt-label" htmlFor="plan-type">
                סוג המוצר
              </label>
              <select
                id="plan-type"
                className="wt-select"
                value={type}
                onChange={(e) => setType(e.target.value as PlanType)}
              >
                {(Object.keys(PLAN_TYPE_LABELS) as PlanType[]).map((k) => (
                  <option key={k} value={k}>
                    {PLAN_TYPE_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="wt-label" htmlFor="plan-price">
                מחיר (₪)
              </label>
              <input
                id="plan-price"
                type="number"
                min={0}
                step="1"
                className="wt-input"
                placeholder="360"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          </div>

          {type === 'monthly_limited' ? (
            <>
              <label className="wt-label" htmlFor="plan-cpm">
                כמות אימונים בחודש
              </label>
              <input
                id="plan-cpm"
                type="number"
                min={1}
                max={31}
                className="wt-input"
                value={classesPerMonth}
                onChange={(e) => setClassesPerMonth(e.target.value)}
              />
            </>
          ) : null}

          {type === 'punch_card' ? (
            <>
              <label className="wt-label" htmlFor="plan-punches">
                מספר כניסות בכרטיסייה
              </label>
              <input
                id="plan-punches"
                type="number"
                min={1}
                max={100}
                className="wt-input"
                value={punchCount}
                onChange={(e) => setPunchCount(e.target.value)}
              />
            </>
          ) : null}

          <label className="wt-label" htmlFor="plan-desc">
            מלל ותיאור המנוי / המוצר (מופיע למתאמנים מתחת לשם)
          </label>
          <textarea
            id="plan-desc"
            className="wt-textarea"
            style={{ minHeight: 76 }}
            placeholder="למשל: כניסה חופשית לכל אימוני השבוע ושישיטרייל + מחיר מנוי מיוחד באירועי פרימיום"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <label className="wt-label" htmlFor="plan-upay-url">
            קישור לדף התשלום ב-UPay
          </label>
          <input
            id="plan-upay-url"
            className="wt-input"
            dir="ltr"
            placeholder="https://app.upay.co.il/..."
            value={upayPaymentUrl}
            onChange={(e) => setUpayPaymentUrl(e.target.value)}
          />

          <label className="wt-label" htmlFor="plan-upay-code">
            קוד מוצר ב-UPay (לזיהוי אוטומטי ב-Webhook — אופציונלי, יווצר אוטומטית אם ריק)
          </label>
          <input
            id="plan-upay-code"
            className="wt-input"
            dir="ltr"
            placeholder="למשל: UPAY-UNLIMITED"
            value={upayProductCode}
            onChange={(e) => setUpayProductCode(e.target.value)}
          />

          <label className="wt-check-row" style={{ marginTop: 12, fontSize: 14 }}>
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            <span>מוצג למתאמנים בעמוד המנויים (פעיל למכירה)</span>
          </label>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
            <button type="submit" className="wt-btn" style={{ flex: 1 }} disabled={saving}>
              {saving ? 'שומר...' : initialPlan ? 'שמירת שינויים' : 'הוספת מנוי / מוצר'}
            </button>
            {initialPlan ? (
              <button
                type="button"
                className="wt-btn wt-btn--danger wt-btn--sm"
                disabled={saving}
                onClick={handleDelete}
              >
                <Trash2 size={14} /> מחיקה
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
};
