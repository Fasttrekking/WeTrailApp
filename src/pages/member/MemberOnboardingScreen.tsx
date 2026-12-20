import React, { useState } from 'react';
import { CheckCircle2, ClipboardList, LogOut, ShieldCheck } from 'lucide-react';
import { useWeTrail } from '../../context/WeTrailContext';
import type { MemberGender, ShirtSize } from '../../types/wetrail';
import {
  isValidBirthDate,
  isValidEmail,
  isValidIsraeliId,
  isValidIsraeliPhone,
} from '../../utils/validators';

interface Props {
  onComplete: () => void;
}

const SHIRT_SIZES: ShirtSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const MemberOnboardingScreen: React.FC<Props> = ({ onComplete }) => {
  const { currentUser, completeMemberRegistration, logout } = useWeTrail();

  const existingParts = (currentUser?.name ?? '').trim().split(/\s+/);
  const guessedFirst =
    currentUser?.firstName ||
    (currentUser?.name && currentUser.name !== currentUser.email.split('@')[0]
      ? existingParts[0] ?? ''
      : '');
  const guessedLast =
    currentUser?.lastName ||
    (existingParts.length > 1 ? existingParts.slice(1).join(' ') : '');

  const cleanInitialPhone = (raw?: string): string => {
    if (!raw || raw.startsWith('pending-')) return '';
    // Strip any legacy random suffix like "0522459690-8-8a51" or "0522459690-8a51"
    const stripped = raw.trim().replace(/-[0-9a-f]{1,8}(-[0-9a-f]{1,8})?$/i, '');
    return stripped.replace(/[^0-9-]/g, '');
  };

  const [firstName, setFirstName] = useState(guessedFirst);
  const [lastName, setLastName] = useState(guessedLast);
  const [phone, setPhone] = useState(cleanInitialPhone(currentUser?.phone));
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [nationalId, setNationalId] = useState(currentUser?.nationalId ?? '');
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const [city, setCity] = useState(currentUser?.city ?? '');
  const [gender, setGender] = useState<MemberGender | ''>(currentUser?.gender ?? '');
  const [birthDate, setBirthDate] = useState(currentUser?.birthDate ?? '');
  const [shirtSize, setShirtSize] = useState<ShirtSize | ''>(currentUser?.shirtSize ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!currentUser) return null;

  const validateAll = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (firstName.trim().length < 2 || /\d/.test(firstName)) {
      errs.firstName = 'יש להזין שם פרטי תקין (לפחות 2 אותיות)';
    }
    if (lastName.trim().length < 2 || /\d/.test(lastName)) {
      errs.lastName = 'יש להזין שם משפחה תקין (לפחות 2 אותיות)';
    }
    if (!isValidIsraeliPhone(phone)) {
      errs.phone = 'יש להזין מספר טלפון נייד ישראלי תקין (למשל 052-1234567)';
    }
    if (!isValidEmail(email)) {
      errs.email = 'כתובת האימייל אינה תקינה';
    }
    if (!isValidIsraeliId(nationalId)) {
      errs.nationalId = 'מספר תעודת הזהות אינו תקין (יש להזין 9 ספרות תקינות)';
    }
    if (address.trim().length < 2) {
      errs.address = 'יש להזין כתובת מגורים (רחוב ומספר בית)';
    }
    if (city.trim().length < 2) {
      errs.city = 'יש להזין שם עיר / יישוב';
    }
    if (!gender) {
      errs.gender = 'יש לבחור מגדר';
    }
    const bdCheck = isValidBirthDate(birthDate);
    if (!bdCheck.ok) {
      errs.birthDate = bdCheck.error || 'תאריך לידה אינו תקין';
    }
    if (!shirtSize) {
      errs.shirtSize = 'יש לבחור מידת חולצה';
    }
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errs = validateAll();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setSubmitError('יש להשלים ולתקן את כל השדות המסומנים לפני המעבר להצהרת הבריאות.');
      return;
    }

    setSaving(true);
    const res = await completeMemberRegistration({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      nationalId: nationalId.replace(/\D/g, '').padStart(9, '0'),
      address: address.trim(),
      city: city.trim(),
      gender: gender as MemberGender,
      birthDate,
      shirtSize: shirtSize as ShirtSize,
    });
    setSaving(false);

    if (!res.ok) {
      setSubmitError(res.error || 'שגיאה בשמירת הפרטים — נסו שוב');
      return;
    }
    onComplete();
  };

  const fieldErrStyle: React.CSSProperties = {
    color: '#fca5a5',
    fontSize: 12,
    marginTop: 4,
    fontWeight: 600,
  };

  return (
    <div className="wt-auth-screen" style={{ paddingBottom: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ direction: 'ltr' }}>
          <img
            src="/icons/wetrail-logo.png"
            alt="WeTrail"
            style={{ height: 38, width: 'auto', display: 'block' }}
          />
        </div>
        <button type="button" className="wt-icon-btn" onClick={logout} title="התנתקות">
          <LogOut size={14} /> יציאה
        </button>
      </div>

      {/* Step progress indicator */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <span
          className="wt-chip wt-chip--coral"
          style={{ fontSize: 12, fontWeight: 800 }}
        >
          שלב 1 מתוך 2 · פרטי רישום
        </span>
        <span
          className="wt-chip"
          style={{ background: 'rgba(255,255,255,0.1)', color: '#CFCBEA', fontSize: 12 }}
        >
          שלב 2 · הצהרת בריאות
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <ClipboardList size={26} color="#E4705A" />
        <h1 className="wt-h1" style={{ fontSize: 24 }}>
          השלמת פרטי מתאמן חדש
        </h1>
      </div>
      <p style={{ color: '#CFCBEA', fontSize: 14, marginTop: 6, lineHeight: 1.5 }}>
        לפני המעבר להצהרת הבריאות, יש להשלים את כל הפרטים האישיים לצורך רישום למועדון, ביטוח
        והזמנת חולצות מועדון.
      </p>

      <form onSubmit={handleSubmit} noValidate style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div className="wt-grid-2">
          <div>
            <label className="wt-label" htmlFor="ob-first">
              שם פרטי *
            </label>
            <input
              id="ob-first"
              className="wt-input"
              placeholder="למשל: דנה"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                if (errors.firstName) setErrors((p) => ({ ...p, firstName: '' }));
              }}
            />
            {errors.firstName ? <div style={fieldErrStyle}>{errors.firstName}</div> : null}
          </div>

          <div>
            <label className="wt-label" htmlFor="ob-last">
              שם משפחה *
            </label>
            <input
              id="ob-last"
              className="wt-input"
              placeholder="למשל: ישראלי"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                if (errors.lastName) setErrors((p) => ({ ...p, lastName: '' }));
              }}
            />
            {errors.lastName ? <div style={fieldErrStyle}>{errors.lastName}</div> : null}
          </div>
        </div>

        <label className="wt-label" htmlFor="ob-phone">
          טלפון נייד *
        </label>
        <input
          id="ob-phone"
          type="tel"
          dir="ltr"
          className="wt-input"
          placeholder="052-0000000"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
          }}
        />
        {errors.phone ? <div style={fieldErrStyle}>{errors.phone}</div> : null}

        <label className="wt-label" htmlFor="ob-email">
          אימייל (מאומת) *
        </label>
        <input
          id="ob-email"
          type="email"
          dir="ltr"
          className="wt-input"
          value={email}
          readOnly
          style={{ opacity: 0.78 }}
        />
        {errors.email ? <div style={fieldErrStyle}>{errors.email}</div> : null}

        <label className="wt-label" htmlFor="ob-nid">
          תעודת זהות (9 ספרות) *
        </label>
        <input
          id="ob-nid"
          type="text"
          inputMode="numeric"
          dir="ltr"
          maxLength={9}
          className="wt-input"
          placeholder="למשל: 012345678"
          value={nationalId}
          onChange={(e) => {
            setNationalId(e.target.value.replace(/\D/g, '').slice(0, 9));
            if (errors.nationalId) setErrors((p) => ({ ...p, nationalId: '' }));
          }}
        />
        {errors.nationalId ? <div style={fieldErrStyle}>{errors.nationalId}</div> : null}

        <div className="wt-grid-2">
          <div>
            <label className="wt-label" htmlFor="ob-address">
              כתובת (רחוב ומספר) *
            </label>
            <input
              id="ob-address"
              className="wt-input"
              placeholder="למשל: הרצל 12"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) setErrors((p) => ({ ...p, address: '' }));
              }}
            />
            {errors.address ? <div style={fieldErrStyle}>{errors.address}</div> : null}
          </div>

          <div>
            <label className="wt-label" htmlFor="ob-city">
              עיר / יישוב *
            </label>
            <input
              id="ob-city"
              className="wt-input"
              placeholder="למשל: חיפה"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                if (errors.city) setErrors((p) => ({ ...p, city: '' }));
              }}
            />
            {errors.city ? <div style={fieldErrStyle}>{errors.city}</div> : null}
          </div>
        </div>

        <label className="wt-label" htmlFor="ob-birth">
          תאריך לידה *
        </label>
        <input
          id="ob-birth"
          type="date"
          dir="ltr"
          className="wt-input"
          value={birthDate}
          onChange={(e) => {
            setBirthDate(e.target.value);
            if (errors.birthDate) setErrors((p) => ({ ...p, birthDate: '' }));
          }}
        />
        {errors.birthDate ? <div style={fieldErrStyle}>{errors.birthDate}</div> : null}

        <label className="wt-label">מגדר *</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {(
            [
              { id: 'female', label: 'נקבה' },
              { id: 'male', label: 'זכר' },
              { id: 'other', label: 'אחר' },
            ] as const
          ).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setGender(g.id);
                if (errors.gender) setErrors((p) => ({ ...p, gender: '' }));
              }}
              style={{
                flex: 1,
                minHeight: 42,
                borderRadius: 10,
                border: '1.5px solid rgba(255,255,255,0.22)',
                background: gender === g.id ? '#E4705A' : 'rgba(255,255,255,0.06)',
                color: gender === g.id ? '#110840' : '#fff',
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
        {errors.gender ? <div style={fieldErrStyle}>{errors.gender}</div> : null}

        <label className="wt-label">מידת חולצה *</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
          {SHIRT_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => {
                setShirtSize(sz);
                if (errors.shirtSize) setErrors((p) => ({ ...p, shirtSize: '' }));
              }}
              style={{
                minHeight: 42,
                borderRadius: 10,
                border: '1.5px solid rgba(255,255,255,0.22)',
                background: shirtSize === sz ? '#E4705A' : 'rgba(255,255,255,0.06)',
                color: shirtSize === sz ? '#110840' : '#fff',
                fontWeight: 800,
                fontSize: 13,
              }}
            >
              {sz}
            </button>
          ))}
        </div>
        {errors.shirtSize ? <div style={fieldErrStyle}>{errors.shirtSize}</div> : null}

        {submitError ? (
          <div
            style={{
              marginTop: 12,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'rgba(228,112,90,0.18)',
              border: '1px solid rgba(252,165,165,0.45)',
              color: '#fecaca',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {submitError}
          </div>
        ) : null}

        <button type="submit" className="wt-btn" style={{ marginTop: 18 }} disabled={saving}>
          {saving ? (
            'מאמת ושומר פרטים...'
          ) : (
            <>
              <ShieldCheck size={18} />
              אימות פרטים ומעבר להצהרת בריאות
            </>
          )}
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginTop: 12,
            fontSize: 12,
            color: '#CFCBEA',
          }}
        >
          <CheckCircle2 size={14} color="#E4705A" />
          הפרטים שמורים בצורה מאובטחת וחשופים להנהלת המועדון בלבד.
        </div>
      </form>
    </div>
  );
};
