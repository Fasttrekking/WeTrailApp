import React, { useState } from 'react';
import { HeartPulse, ShieldAlert } from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { getMemberHealthDeclaration } from '../../services/wetrailEngine';

interface Props {
  onComplete: () => void;
  onSkip?: () => void;
  isRenewal?: boolean;
}

export const HealthDeclarationScreen: React.FC<Props> = ({ onComplete, onSkip, isRenewal }) => {
  const { currentUser, state, submitHealthDeclaration } = useWeTrail();
  const prev = currentUser ? getMemberHealthDeclaration(state, currentUser.id) : undefined;

  const [medicalCondition, setMedicalCondition] = useState(prev?.answers.medicalCondition ?? false);
  const [regularMedication, setRegularMedication] = useState(prev?.answers.regularMedication ?? false);
  const [chestPainOrDizziness, setChestPainOrDizziness] = useState(
    prev?.answers.chestPainOrDizziness ?? false
  );
  const [notes, setNotes] = useState(prev?.answers.notes ?? '');
  const [confirmed, setConfirmed] = useState(false);

  const anyFlag = medicalCondition || regularMedication || chestPainOrDizziness;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) return;
    submitHealthDeclaration({
      medicalCondition,
      regularMedication,
      chestPainOrDizziness,
      notes: notes.trim() || undefined,
    });
    onComplete();
  };

  return (
    <div className="wt-auth-screen">
      <div style={{ marginTop: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-start', direction: 'ltr', marginBottom: 14 }}>
          <img
            src="/icons/wetrail-logo.png"
            alt="WeTrail"
            style={{ height: 40, width: 'auto', display: 'block' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <HeartPulse size={26} color="#E4705A" />
          <h1 className="wt-h1" style={{ fontSize: 26 }}>
            {isRenewal ? 'חידוש שנתי · הצהרת בריאות' : 'עוד רגע רצים'}
          </h1>
        </div>
        <p style={{ color: '#CFCBEA', fontSize: 14, marginTop: 8, lineHeight: 1.5 }}>
          {isRenewal
            ? 'חלפה שנה מההצהרה הקודמת. לחידוש ההשתתפות באימונים, נא לאשר מחדש את הצהרת הבריאות.'
            : 'הצהרת בריאות שנתית. התשובות מוצפנות וחשופות למנהלת המועדון בלבד.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[
          {
            label: 'יש לי מגבלה רפואית שמשפיעה על פעילות גופנית',
            value: medicalCondition,
            setter: setMedicalCondition,
          },
          {
            label: 'אני נוטל/ת תרופות באופן קבוע',
            value: regularMedication,
            setter: setRegularMedication,
          },
          {
            label: 'הרגשתי כאב בחזה או סחרחורת בזמן מאמץ',
            value: chestPainOrDizziness,
            setter: setChestPainOrDizziness,
          },
        ].map((q) => (
          <div
            key={q.label}
            style={{
              background: 'rgba(255,255,255,0.07)',
              borderRadius: 16,
              padding: 14,
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>{q.label}</div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={() => q.setter(true)}
                style={{
                  flex: 1,
                  minHeight: 42,
                  borderRadius: 10,
                  border: '1.5px solid rgba(255,255,255,0.22)',
                  background: q.value ? '#E4705A' : 'transparent',
                  color: q.value ? '#110840' : '#fff',
                  fontWeight: 800,
                }}
              >
                כן
              </button>
              <button
                type="button"
                onClick={() => q.setter(false)}
                style={{
                  flex: 1,
                  minHeight: 42,
                  borderRadius: 10,
                  border: '1.5px solid rgba(255,255,255,0.22)',
                  background: !q.value ? '#ffffff' : 'transparent',
                  color: !q.value ? '#110840' : '#fff',
                  fontWeight: 800,
                }}
              >
                לא
              </button>
            </div>
          </div>
        ))}

        {anyFlag ? (
          <div
            style={{
              background: 'rgba(228,112,90,0.15)',
              border: '1px solid rgba(228,112,90,0.4)',
              borderRadius: 14,
              padding: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#FCE9C8' }}>
              <ShieldAlert size={16} />
              סימנת "כן" — המנהלת תקבל דגל לבדיקה ותוכל ליצור איתך קשר לפי הצורך
            </div>
            <label className="wt-label" htmlFor="hd-notes" style={{ marginTop: 8 }}>
              פירוט קצר (לעיני המנהלת בלבד)
            </label>
            <textarea
              id="hd-notes"
              className="wt-textarea"
              style={{ background: 'rgba(255,255,255,0.09)', color: '#fff', borderColor: 'rgba(255,255,255,0.22)' }}
              placeholder="למשל: אסתמה קלה במאמץ, אישור רופא ספורט..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        ) : null}

        <label className="wt-check-row" style={{ marginTop: 6, fontSize: 14, lineHeight: 1.45 }}>
          <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          <span>אני מצהיר/ה שהפרטים נכונים, שאני כשיר/ה לפעילות גופנית ושאעדכן על כל שינוי רפואי.</span>
        </label>

        <button type="submit" className="wt-btn" disabled={!confirmed} style={{ marginTop: 10 }}>
          אישור ושמירה
        </button>

        {onSkip ? (
          <button
            type="button"
            onClick={onSkip}
            style={{
              background: 'none',
              border: 0,
              color: '#CFCBEA',
              fontSize: 13,
              marginTop: 4,
              textDecoration: 'underline',
            }}
          >
            אמלא מאוחר יותר (ללא אפשרות הרשמה לאימונים)
          </button>
        ) : null}
      </form>
    </div>
  );
};
