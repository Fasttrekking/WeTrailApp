import React, { useRef, useState } from 'react';
import { ArrowRight, Lock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { API_MODE } from '../../services/supabaseClient';

export const AuthScreen: React.FC = () => {
  const { pendingOtp, requestEmailOtp, verifyEmailOtp, cancelPendingOtp, state } = useWeTrail();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await requestEmailOtp(email, phone, name);
      if (!res.ok) {
        setError(res.error || 'שגיאה בשליחת הקוד');
        return;
      }
      setDigits(['', '', '', '', '', '']);
      window.setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'שגיאה לא צפויה בשליחת האימות');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (idx: number, raw: string) => {
    const val = raw.replace(/\D/g, '');
    if (val.length > 1) {
      const next = [...digits];
      for (let i = 0; i < 6 && i < val.length; i++) {
        next[i] = val[i];
      }
      setDigits(next);
      inputRefs.current[Math.min(5, val.length)]?.focus();
      return;
    }
    const next = [...digits];
    next[idx] = val;
    setDigits(next);
    if (val && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await verifyEmailOtp(digits.join(''));
      if (!res.ok) setError(res.error || 'קוד שגוי');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'שגיאה באימות הקוד');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoUser = (memberEmail: string, memberPhone: string) => {
    setEmail(memberEmail);
    setPhone(memberPhone);
    setError(null);
  };

  if (pendingOtp) {
    return (
      <div className="wt-auth-screen">
        <button
          type="button"
          onClick={cancelPendingOtp}
          style={{
            background: 'none',
            border: 0,
            color: '#CFCBEA',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 14,
            fontWeight: 600,
            alignSelf: 'flex-start',
            padding: 0,
          }}
        >
          <ArrowRight size={16} />
          חזרה לשינוי פרטים
        </button>

        <div style={{ marginTop: 48 }}>
          <h1 className="wt-h1" style={{ fontSize: 28 }}>
            בדקו את המייל שלכם
          </h1>
          <p style={{ color: '#CFCBEA', fontSize: 14, marginTop: 8, lineHeight: 1.55 }}>
            שלחנו אימות למייל <strong>{pendingOtp.email}</strong>
            <br />
            {API_MODE === 'supabase'
              ? 'לחצו על הקישור "Sign in" במייל לכניסה אוטומטית (או הזינו קוד 6 ספרות אם מופיע במייל).'
              : 'הזינו את הקוד בן 6 הספרות שקיבלתם.'}
            <br />
            טלפון מאומת: <strong dir="ltr">{pendingOtp.phone}</strong>
          </p>
        </div>

        <form onSubmit={handleVerify} style={{ marginTop: 12 }}>
          <div className="wt-otp-grid">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                aria-label={`ספרה ${i + 1}`}
                className="wt-otp-box"
                value={d}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
              />
            ))}
          </div>

          {API_MODE === 'mock' ? (
            <div
              style={{
                marginTop: 14,
                padding: '10px 12px',
                borderRadius: 12,
                background: 'rgba(228,112,90,0.14)',
                border: '1px solid rgba(228,112,90,0.35)',
                fontSize: 13,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>קוד דמו לבדיקה מהירה: <strong>482710</strong></span>
              <button
                type="button"
                onClick={() => setDigits(['4', '8', '2', '7', '1', '0'])}
                style={{
                  background: '#E4705A',
                  color: '#110840',
                  border: 0,
                  borderRadius: 8,
                  padding: '4px 10px',
                  fontWeight: 800,
                  fontSize: 12,
                }}
              >
                מלא קוד
              </button>
            </div>
          ) : null}

          {error ? (
            <div style={{ color: '#fca5a5', fontSize: 13, marginTop: 10, fontWeight: 600 }}>
              {error}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => requestEmailOtp(pendingOtp.email, pendingOtp.phone, pendingOtp.name)}
            style={{
              background: 'none',
              border: 0,
              color: '#CFCBEA',
              textDecoration: 'underline',
              fontSize: 13,
              marginTop: 16,
              padding: 0,
            }}
          >
            לא קיבלתי קוד, שלחו שוב למייל
          </button>

          <button type="submit" className="wt-btn" style={{ marginTop: 22 }} disabled={submitting}>
            {submitting ? 'מאמת קוד...' : 'כניסה ואימות מנוי'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="wt-auth-screen">
      <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-start', direction: 'ltr' }}>
        <img
          src="/icons/wetrail-logo.png"
          alt={`${state.settings.clubName} · ${state.settings.clubTagline}`}
          style={{ height: 64, width: 'auto', maxWidth: '100%', display: 'block' }}
        />
      </div>

      <div style={{ marginTop: 36 }}>
        <h1 className="wt-h1" style={{ fontSize: 23, fontWeight: 800 }}>
          נעים להכיר. כניסה מאומתת למועדון
        </h1>
        <p style={{ color: '#CFCBEA', fontSize: 14, marginTop: 8, lineHeight: 1.55 }}>
          כדי לצפות בלוח האימונים, במתנות שישיטרייל, במיקומים ובקובצי ה-GPX — יש להזדהות עם
          <strong> מייל (קוד OTP) ומספר טלפון</strong>. בכל כניסה המערכת בודקת בזמן אמת את סטטוס המנוי שלך.
        </p>
      </div>

      <form onSubmit={handleSendOtp} style={{ marginTop: 16 }}>
        <label className="wt-label" htmlFor="auth-email">
          <Mail size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
          כתובת מייל (לקבלת קוד אימות OTP וזיהוי מול UPay)
        </label>
        <input
          id="auth-email"
          type="email"
          required
          dir="ltr"
          className="wt-input"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="wt-label" htmlFor="auth-phone">
          <Phone size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
          מספר טלפון נייד (חובה)
        </label>
        <input
          id="auth-phone"
          type="tel"
          required
          dir="ltr"
          className="wt-input"
          placeholder="052-0000000"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <label className="wt-label" htmlFor="auth-name">
          שם מלא (למצטרפים חדשים)
        </label>
        <input
          id="auth-name"
          type="text"
          className="wt-input"
          placeholder="למשל: דנה ישראלי"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {error ? (
          <div style={{ color: '#fca5a5', fontSize: 13, marginTop: 10, fontWeight: 600 }}>
            {error}
          </div>
        ) : null}

        <button type="submit" className="wt-btn" style={{ marginTop: 22 }} disabled={submitting}>
          <ShieldCheck size={18} />
          {submitting ? 'שולח קוד למייל...' : 'שלחו לי קוד אימות למייל'}
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginTop: 14,
            fontSize: 12,
            color: '#CFCBEA',
          }}
        >
          <Lock size={14} color="#E4705A" />
          ללא סיסמאות · ההתחברות נשמרת במכשיר והזכאות נבדקת חיה בכל פתיחה.
        </div>
      </form>

      {/* Quick demo shortcuts (hidden in live Supabase mode) */}
      {API_MODE === 'mock' ? (
        <div
          style={{
            marginTop: 28,
            paddingTop: 18,
            borderTop: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div style={{ fontSize: 12, color: '#CFCBEA', marginBottom: 8 }}>
            מילוי מהיר לבדיקה (מצב דמו):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className="wt-icon-btn"
              style={{ fontSize: 11, minHeight: 30 }}
              onClick={() => fillDemoUser('noa.levi@example.com', '052-4112233')}
            >
              נועה (מנוי פעיל)
            </button>
            <button
              type="button"
              className="wt-icon-btn"
              style={{ fontSize: 11, minHeight: 30 }}
              onClick={() => fillDemoUser('daniel.cohen@example.com', '050-7334455')}
            >
              דניאל (4 מתנות שישיטרייל)
            </button>
            <button
              type="button"
              className="wt-icon-btn"
              style={{ fontSize: 11, minHeight: 30 }}
              onClick={() => fillDemoUser('oren.shemesh@example.com', '053-6007788')}
            >
              אורן (נעול – פג תוקף)
            </button>
            <button
              type="button"
              className="wt-icon-btn"
              style={{ fontSize: 11, minHeight: 30 }}
              onClick={() => fillDemoUser('yael@wetrail.co.il', '054-5552003')}
            >
              יעל בר (מאמנת)
            </button>
            <button
              type="button"
              className="wt-icon-btn"
              style={{ fontSize: 11, minHeight: 30 }}
              onClick={() => fillDemoUser('etty@wetrail.co.il', '052-5551001')}
            >
              עטי (מנהלת)
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
