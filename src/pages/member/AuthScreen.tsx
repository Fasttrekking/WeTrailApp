import React, { useRef, useState } from 'react';
import { ArrowRight, Lock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import { API_MODE } from '../../services/supabaseClient';

export const AuthScreen: React.FC = () => {
  const { pendingOtp, checkMemberExists, requestEmailOtp, verifyEmailOtp, cancelPendingOtp, state } =
    useWeTrail();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [isNewMemberMode, setIsNewMemberMode] = useState(false);
  const [newMemberNotice, setNewMemberNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const otpInputRef = useRef<HTMLInputElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNewMemberNotice(null);

    if (!email.trim() || !email.includes('@')) {
      setError('נא להזין כתובת אימייל תקינה');
      return;
    }
    const cleanPhoneDigits = phone.replace(/\D/g, '');
    if (cleanPhoneDigits.length < 9) {
      setError('חובה להזין מספר טלפון נייד תקין');
      return;
    }

    if (isNewMemberMode && !name.trim()) {
      setError('נא להזין שם מלא להרשמת מתאמן חדש');
      return;
    }

    setSubmitting(true);
    try {
      // If user is on the regular login screen, check if they exist in the club first
      if (!isNewMemberMode) {
        const exists = await checkMemberExists(email, phone);
        if (exists === false) {
          setIsNewMemberMode(true);
          setNewMemberNotice(
            'לא מצאנו אותך עדיין במועדון — העברנו אותך אוטומטית להרשמת מתאמן חדש! מלא/י שם מלא ונמשיך.'
          );
          window.setTimeout(() => nameInputRef.current?.focus(), 80);
          return;
        }
      }

      const res = await requestEmailOtp(email, phone, isNewMemberMode ? name : undefined);
      if (!res.ok) {
        setError(res.error || 'שגיאה בשליחת הקוד');
        return;
      }
      setOtpCode('');
      window.setTimeout(() => otpInputRef.current?.focus(), 80);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'שגיאה לא צפויה בשליחת האימות');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await verifyEmailOtp(otpCode.replace(/\D/g, ''));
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

        <div style={{ marginTop: 36 }}>
          <h1 className="wt-h1" style={{ fontSize: 26 }}>
            הזינו את קוד האימות
          </h1>
          <p style={{ color: '#CFCBEA', fontSize: 14, marginTop: 8, lineHeight: 1.55 }}>
            שלחנו קוד אימות למייל <strong>{pendingOtp.email}</strong>
            <br />
            {API_MODE === 'supabase'
              ? 'הדביקו או הקלידו את הקוד מהמייל (6 או 8 ספרות), או לחצו על קישור הכניסה במייל.'
              : 'הזינו את הקוד בן 6 הספרות שקיבלתם.'}
            <br />
            טלפון מאומת: <strong dir="ltr">{pendingOtp.phone}</strong>
          </p>
        </div>

        <form onSubmit={handleVerify} style={{ marginTop: 8 }}>
          <input
            ref={otpInputRef}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            aria-label="קוד אימות"
            className="wt-otp-single"
            placeholder="הקלידו קוד"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 10))}
          />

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
                onClick={() => setOtpCode('482710')}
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

      <div style={{ marginTop: 32 }}>
        <h1 className="wt-h1" style={{ fontSize: 23, fontWeight: 800 }}>
          {isNewMemberMode
            ? 'הצטרפות כמנוי חדש ל-WeTrail'
            : state.settings.texts?.loginTitle || 'נעים להכיר. כניסה למועדון WeTrail'}
        </h1>
        <p style={{ color: '#CFCBEA', fontSize: 14, marginTop: 8, lineHeight: 1.55 }}>
          {isNewMemberMode
            ? 'הזינו שם מלא, אימייל וטלפון — נשלח אליכם קוד אימות למייל ותועברו להצהרת בריאות קצרה.'
            : state.settings.texts?.loginSubtitle ||
              'כדי לצפות בלוח האימונים, במתנות שישיטרייל, במיקומים ובקובצי ה-GPX — התחברו עם מייל וטלפון.'}
        </p>
      </div>

      <form onSubmit={handleSendOtp} style={{ marginTop: 16 }}>
        {newMemberNotice ? (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'rgba(228,112,90,0.18)',
              border: '1px solid rgba(228,112,90,0.55)',
              color: '#FCE9C8',
              fontSize: 13,
              fontWeight: 700,
              lineHeight: 1.45,
            }}
          >
            {newMemberNotice}
          </div>
        ) : null}

        {isNewMemberMode ? (
          <>
            <label className="wt-label" htmlFor="auth-name">
              שם מלא (חובה למתאמן חדש)
            </label>
            <input
              ref={nameInputRef}
              id="auth-name"
              type="text"
              required
              className="wt-input"
              placeholder="למשל: דנה ישראלי"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </>
        ) : null}

        <label className="wt-label" htmlFor="auth-email">
          <Mail size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
          כתובת אימייל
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
          מספר טלפון נייד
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

        {error ? (
          <div style={{ color: '#fca5a5', fontSize: 13, marginTop: 10, fontWeight: 600 }}>
            {error}
          </div>
        ) : null}

        <button type="submit" className="wt-btn" style={{ marginTop: 22 }} disabled={submitting}>
          <ShieldCheck size={18} />
          {submitting
            ? 'שולח קוד אימות למייל...'
            : isNewMemberMode
              ? 'הרשמה וקבלת קוד אימות'
              : 'התחברות לקבלת קוד אימות'}
        </button>

        {/* New Member / Existing Member toggle link right under the button */}
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button
            type="button"
            onClick={() => {
              setIsNewMemberMode((v) => !v);
              setNewMemberNotice(null);
              setError(null);
            }}
            style={{
              background: 'none',
              border: 0,
              color: '#E4705A',
              fontSize: 14,
              fontWeight: 700,
              textDecoration: 'underline',
              padding: '4px 8px',
            }}
          >
            {isNewMemberMode
              ? 'כבר רשומים במועדון? חזרה להתחברות'
              : 'מנוי חדש? לחצו כאן להרשמה'}
          </button>
        </div>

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
