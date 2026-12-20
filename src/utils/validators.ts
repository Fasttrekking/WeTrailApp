import type { Member, MemberGender } from '../types/wetrail';

/**
 * Official Israeli ID (תעודת זהות) check-digit validation (Mod-10 algorithm).
 * Accepts 5–9 digits (pads with leading zeros to 9 digits).
 */
export function isValidIsraeliId(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 5 || digits.length > 9) return false;
  if (/^0+$/.test(digits)) return false;
  const padded = digits.padStart(9, '0');
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    let n = Number(padded[i]) * ((i % 2) + 1);
    if (n > 9) n -= 9;
    sum += n;
  }
  return sum % 10 === 0;
}

export function isValidIsraeliPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('972')) {
    const local = '0' + digits.slice(3);
    return /^05\d{8}$/.test(local) || /^0[2-9]\d{7,8}$/.test(local);
  }
  return /^05\d{8}$/.test(digits) || /^0[2-9]\d{7,8}$/.test(digits);
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
}

export function isValidBirthDate(raw: string): { ok: boolean; error?: string } {
  if (!raw) return { ok: false, error: 'יש להזין תאריך לידה' };
  const d = new Date(raw + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return { ok: false, error: 'תאריך לידה אינו תקין' };
  const now = new Date();
  if (d.getTime() > now.getTime()) return { ok: false, error: 'תאריך הלידה לא יכול להיות בעתיד' };
  const ageYears = (now.getTime() - d.getTime()) / (365.25 * 86400000);
  if (ageYears < 10 || ageYears > 110) {
    return { ok: false, error: 'נא להזין תאריך לידה תקין (גיל בין 10 ל-110)' };
  }
  return { ok: true };
}

export function isMemberProfileComplete(m: Member): boolean {
  // Admins and trainers are staff and never blocked by new-member registration
  if (m.role !== 'member') return true;
  if (m.profileCompleted) return true;
  return Boolean(
    m.firstName?.trim() &&
      m.lastName?.trim() &&
      m.phone?.trim() &&
      !m.phone.startsWith('pending-') &&
      m.email?.trim() &&
      m.nationalId?.trim() &&
      m.address?.trim() &&
      m.city?.trim() &&
      m.gender &&
      m.birthDate &&
      m.shirtSize
  );
}

export function getGenderLabel(gender?: MemberGender): string {
  switch (gender) {
    case 'male':
      return 'זכר';
    case 'female':
      return 'נקבה';
    case 'other':
      return 'אחר';
    default:
      return 'לא צוין';
  }
}
