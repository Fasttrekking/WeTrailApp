import type { ClassKind, ClassSession, GpxFile } from '../types/wetrail';

export const HEB_DAYS_SHORT = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
export const HEB_MONTHS_SHORT = [
  'ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יונ׳',
  'יול׳', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳',
];

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatDateFull(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('he-IL', {
    weekday: 'long',
    day: 'numeric',
    month: 'numeric',
  });
}

export function formatDateTimeFull(iso: string): string {
  return `${formatDateFull(iso)} · ${formatTime(iso)}`;
}

export function isMultiDay(startsAt: string, endsAt: string): boolean {
  const a = new Date(startsAt);
  const b = new Date(endsAt);
  return a.toDateString() !== b.toDateString();
}

export function getEndOfCurrentCalendarMonth(): string {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return lastDay.toISOString().slice(0, 10);
}

export function getClassKindLabel(kind: ClassKind): string {
  switch (kind) {
    case 'regular':
      return 'אימון רגיל';
    case 'shishitrail':
      return 'שישיטרייל';
    case 'premium_event':
      return 'אירוע פרימיום';
  }
}

export function downloadGpxFile(file: GpxFile): void {
  const blob = new Blob([file.content], { type: 'application/gpx+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name.endsWith('.gpx') ? file.name : `${file.name}.gpx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csvBody = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  // UTF-8 BOM so Hebrew opens cleanly in Excel
  const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function generateWhatsAppPost(cls: ClassSession, websiteUrl: string): string {
  const dateStr = isMultiDay(cls.startsAt, cls.endsAt)
    ? `${formatDateShort(cls.startsAt)} – ${formatDateShort(cls.endsAt)} (אירוע רב-יומי)`
    : `${formatDateFull(cls.startsAt)} · ${formatTime(cls.startsAt)}`;

  const routeSummary =
    cls.routeGroups && cls.routeGroups.some((rg) => rg.distanceKm || rg.elevationGainM)
      ? '\n🗺️ מסלולי הקבוצות:\n' +
        cls.routeGroups
          .filter((rg) => rg.distanceKm || rg.elevationGainM)
          .map(
            (rg) =>
              `• ${rg.label}: ${rg.distanceKm ? `${rg.distanceKm} ק״מ` : ''}${rg.elevationGainM ? ` · ${rg.elevationGainM} מ׳+` : ''}`
          )
          .join('\n')
      : '';

  const lines = [
    `🏃‍♂️ *${cls.title}* · WeTrail`,
    `📅 ${dateStr}`,
    cls.description ? `\n${cls.description}` : '',
    cls.trainerName ? `\n👟 מאמנים: ${cls.trainerName}` : '',
    routeSummary,
    cls.grantsShishitrailCount > 0
      ? `\n🎁 *כולל ${cls.grantsShishitrailCount} אירועי שישיטרייל במתנה לרוכשים!*`
      : '',
    `\n📍 נקודת המפגש, ניווט ב-Waze, פרופילי AllTrails וקובצי ה-GPX מחכים למנויים ולזכאים באפליקציית WeTrail:`,
    cls.landingUrl ? `🔗 הרשמה ופרטים: ${cls.landingUrl}` : `🔗 כניסה לאפליקציה: ${websiteUrl}`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('972')) return '0' + digits.slice(3);
  return digits;
}

/**
 * Extracts a clean https:// URL from pasted share text (e.g. Waze's Hebrew "Share" message)
 * or adds https:// if missing.
 */
export function normalizeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/https?:\/\/[^\s]+/i);
  if (urlMatch) return urlMatch[0];
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return null;
}

/**
 * Produces a guaranteed working Waze navigation URL on iOS & Android:
 * - Extracts https://waze.com/... even if user pasted Waze's full Hebrew share text
 * - Falls back to Waze search navigation using meetingPoint if no URL was provided
 */
export function buildWazeNavigationUrl(
  wazeUrl?: string | null,
  meetingPoint?: string | null
): string | null {
  const extracted = normalizeExternalUrl(wazeUrl);
  if (extracted) return extracted;
  const query = (wazeUrl?.trim() || meetingPoint?.trim() || '').trim();
  if (!query) return null;
  return `https://waze.com/ul?q=${encodeURIComponent(query)}&navigate=yes`;
}

/**
 * Compresses an uploaded image File on mobile/desktop to a fast JPEG DataURL (<= 1000px wide)
 * so uploads to Supabase Storage and display in PWA are crisp and instant.
 */
export function compressImageFile(file: File, maxWidth = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Invalid image'));
      };
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      if (typeof reader.result === 'string') img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
