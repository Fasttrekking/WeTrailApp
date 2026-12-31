import React, { useState } from 'react';
import {
  Copy,
  FileUp,
  Gift,
  Globe,
  Image,
  Map,
  MessageCircle,
  Mountain,
  Navigation,
  Send,
  Smartphone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_EVENT_TYPES,
  type ClassKind,
  type ClassSession,
  type CustomEventTypeItem,
  type PricingMode,
  type RegistrationMode,
  type RouteGroup,
} from '../../types/wetrail';
import { useWeTrail } from '../../context/WeTrailContext';
import { compressImageFile, generateWhatsAppPost, normalizeExternalUrl } from '../../utils/formatters';
import { EventCopyAgent } from '../../components/EventCopyAgent';

interface Props {
  initialClass?: ClassSession | null;
  seriesOccurrences?: ClassSession[];
  onClose: () => void;
}

function toLocalDateTimeInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 2 * 86400000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function createDefaultRouteGroups(existing?: RouteGroup[]): RouteGroup[] {
  const defaults: RouteGroup[] = [
    {
      id: 'fasttrekking',
      label: 'קבוצת FASTTREKKING',
      distanceKm: '',
      elevationGainM: '',
      allTrailsUrl: '',
      gpxUrl: '',
    },
    {
      id: 'medium',
      label: 'אמצע',
      distanceKm: '',
      elevationGainM: '',
      allTrailsUrl: '',
      gpxUrl: '',
    },
    {
      id: 'long',
      label: 'ארוכה',
      distanceKm: '',
      elevationGainM: '',
      allTrailsUrl: '',
      gpxUrl: '',
    },
  ];
  if (!existing || existing.length === 0) return defaults;
  return defaults.map((def) => existing.find((e) => e.id === def.id) ?? def);
}

export const EventEditorModal: React.FC<Props> = ({ initialClass, seriesOccurrences, onClose }) => {
  const { state, saveClass, updateSettings, showToast } = useWeTrail();
  const isSeriesEdit = Boolean(seriesOccurrences && seriesOccurrences.length > 1);
  const trainers = state.members.filter((m) => m.role === 'admin' || m.role === 'trainer');

  const allEventTypes: CustomEventTypeItem[] = [
    ...DEFAULT_EVENT_TYPES,
    ...(state.settings.texts?.customEventTypes || []).filter(
      (ct) => !DEFAULT_EVENT_TYPES.some((d) => d.slug === ct.slug)
    ),
  ];

  const [kind, setKind] = useState<ClassKind>(initialClass?.kind ?? 'shishitrail');
  const [eventTypeSlug, setEventTypeSlug] = useState<string>(
    initialClass?.eventTypeSlug ||
      (initialClass?.kind === 'premium_event'
        ? 'other_events'
        : initialClass?.kind || 'shishitrail')
  );
  const [addingType, setAddingType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [title, setTitle] = useState(initialClass?.title ?? '');
  const [startsAt, setStartsAt] = useState(toLocalDateTimeInput(initialClass?.startsAt));
  const [endsAt, setEndsAt] = useState(
    toLocalDateTimeInput(
      initialClass?.endsAt ?? new Date(Date.now() + 2 * 86400000 + 2 * 3600000).toISOString()
    )
  );
  const [description, setDescription] = useState(initialClass?.description ?? '');

  // Multi-trainer selection
  const initialTrainerIds =
    initialClass?.trainerIds && initialClass.trainerIds.length > 0
      ? initialClass.trainerIds
      : initialClass?.trainerId
        ? [initialClass.trainerId]
        : trainers[0]
          ? [trainers[0].id]
          : [];
  const [selectedTrainerIds, setSelectedTrainerIds] = useState<string[]>(initialTrainerIds);
  const [capacity, setCapacity] = useState(String(initialClass?.capacity ?? 24));
  const [isRecurring, setIsRecurring] = useState(Boolean(initialClass?.isRecurring));
  const [repeatEveryWeeks, setRepeatEveryWeeks] = useState<number>(() => {
    if (isSeriesEdit && seriesOccurrences && seriesOccurrences.length >= 2) {
      const diffDays = Math.round(
        (new Date(seriesOccurrences[1].startsAt).getTime() -
          new Date(seriesOccurrences[0].startsAt).getTime()) /
          (24 * 60 * 60 * 1000)
      );
      if (diffDays >= 25) return 4;
      if (diffDays >= 18) return 3;
      if (diffDays >= 11) return 2;
    }
    return 1;
  });
  const [applySeriesCadence, setApplySeriesCadence] = useState<boolean>(false);
  const [repeatWeeks, setRepeatWeeks] = useState<number>(8);
  const [useRotatingLocations, setUseRotatingLocations] = useState<boolean>(false);
  const [rotatingLocationsCount, setRotatingLocationsCount] = useState<2 | 3 | 4>(2);
  const [rotatingLocations, setRotatingLocations] = useState<
    Array<{ meetingPoint: string; wazeUrl: string }>
  >([
    { meetingPoint: initialClass?.meetingPoint ?? '', wazeUrl: initialClass?.wazeUrl ?? '' },
    { meetingPoint: '', wazeUrl: '' },
    { meetingPoint: '', wazeUrl: '' },
    { meetingPoint: '', wazeUrl: '' },
  ]);
  const hasDistinctSeriesLocations = Boolean(
    isSeriesEdit &&
      seriesOccurrences &&
      new Set(seriesOccurrences.map((o) => (o.meetingPoint || '').trim()).filter(Boolean)).size > 1
  );
  const [preservePerDateLocations, setPreservePerDateLocations] = useState<boolean>(
    hasDistinctSeriesLocations
  );

  // Universal 1-3 Route Groups selector (works for regular, ShishiTrail & Premium Events)
  const initialRouteCount: 1 | 2 | 3 =
    initialClass?.routeGroups && initialClass.routeGroups.length > 0
      ? (Math.min(3, Math.max(1, initialClass.routeGroups.length)) as 1 | 2 | 3)
      : (initialClass?.kind ?? 'shishitrail') === 'regular'
        ? 1
        : 3;
  const [routeCount, setRouteCount] = useState<1 | 2 | 3>(initialRouteCount);
  const [routeGroups, setRouteGroups] = useState<RouteGroup[]>(() =>
    createDefaultRouteGroups(initialClass?.routeGroups)
  );
  const [activeRouteTab, setActiveRouteTab] = useState<RouteGroup['id']>('fasttrekking');

  // Media + Gated Logistics
  const [coverImageUrl, setCoverImageUrl] = useState(initialClass?.coverImageUrl ?? '');
  const [meetingPoint, setMeetingPoint] = useState(initialClass?.meetingPoint ?? '');
  const [wazeUrl, setWazeUrl] = useState(initialClass?.wazeUrl ?? '');

  // Registration & Pricing
  const [registrationMode, setRegistrationMode] = useState<RegistrationMode>(
    initialClass?.registrationMode ?? 'in_app'
  );
  const [landingUrl, setLandingUrl] = useState(initialClass?.landingUrl ?? '');
  const [pricingMode, setPricingMode] = useState<PricingMode>(
    initialClass?.pricingMode ?? (kind === 'premium_event' ? 'paid_for_all' : 'included_for_members')
  );
  const [priceRegular, setPriceRegular] = useState(String(initialClass?.priceRegular ?? ''));
  const [priceMember, setPriceMember] = useState(String(initialClass?.priceMember ?? ''));
  const [upayUrlRegular, setUpayUrlRegular] = useState(initialClass?.upayUrlRegular ?? '');
  const [upayUrlMember, setUpayUrlMember] = useState(initialClass?.upayUrlMember ?? '');
  const [upayProductCodeRegular, setUpayProductCodeRegular] = useState(
    initialClass?.upayProductCodeRegular ?? ''
  );
  const [grantsShishitrailCount, setGrantsShishitrailCount] = useState(
    String(initialClass?.grantsShishitrailCount ?? (kind === 'premium_event' ? 5 : 0))
  );
  const [cancelPolicyText, setCancelPolicyText] = useState(initialClass?.cancelPolicyText ?? '');

  // One-Touch Publishing channels
  const [featured, setFeatured] = useState(Boolean(initialClass?.featured));
  const [publishToApp, setPublishToApp] = useState(initialClass?.publishToApp ?? true);
  const [publishToWebsite, setPublishToWebsite] = useState(initialClass?.publishToWebsite ?? true);
  const [locationVisibleAt, setLocationVisibleAt] = useState(
    initialClass?.locationVisibleAt ? toLocalDateTimeInput(initialClass.locationVisibleAt) : ''
  );

  // Copywriter Agent auto-opens on New class/event
  const [agentOpenMode, setAgentOpenMode] = useState<'closed' | 'prompt' | 'questions'>(
    initialClass ? 'closed' : 'prompt'
  );

  const toggleTrainer = (id: string) => {
    setSelectedTrainerIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // Keep at least one trainer
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  };

  const selectedTrainersLine =
    selectedTrainerIds
      .map((id) => trainers.find((t) => t.id === id)?.name.replace(/\s*\(.*?\)/g, ''))
      .filter(Boolean)
      .join(' · ') || 'מאמן WeTrail';

  const updateRouteGroup = (groupId: RouteGroup['id'], patch: Partial<RouteGroup>) => {
    setRouteGroups((prev) =>
      prev.map((rg) => (rg.id === groupId ? { ...rg, ...patch } : rg))
    );
  };

  const handleGroupGpxUpload = (groupId: RouteGroup['id'], e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      updateRouteGroup(groupId, { gpxFileName: file.name, gpxContent: content });
      showToast(`קובץ ה-GPX (${file.name}) צורף לקבוצה`);
    };
    reader.readAsText(file);
  };

  const handleRouteCountChange = (nextCount: 1 | 2 | 3) => {
    setRouteCount(nextCount);
    const allowedIds = routeGroups.slice(0, nextCount).map((r) => r.id);
    if (!allowedIds.includes(activeRouteTab)) {
      setActiveRouteTab(allowedIds[0]);
    }
  };

  const handleKindChange = (nextKind: ClassKind) => {
    setKind(nextKind);
    if (nextKind === 'premium_event') {
      setPricingMode('paid_for_all');
      if (grantsShishitrailCount === '0') setGrantsShishitrailCount('5');
      setPublishToWebsite(true);
    } else if (nextKind === 'shishitrail') {
      setPricingMode('included_for_members');
      setGrantsShishitrailCount('0');
      setPublishToWebsite(true);
      handleRouteCountChange(3);
    } else {
      setPricingMode('included_for_members');
      setGrantsShishitrailCount('0');
      handleRouteCountChange(1);
    }
  };

  const handleEventTypeSelect = (typeItem: CustomEventTypeItem) => {
    setEventTypeSlug(typeItem.slug);
    handleKindChange(typeItem.baseKind);
  };

  const handleAddCustomType = () => {
    const label = newTypeName.trim();
    if (!label) return;
    const slug =
      label
        .toLowerCase()
        .replace(/[^\u0590-\u05ffa-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || `type-${Date.now().toString(36).slice(-4)}`;
    const nextItem: CustomEventTypeItem = {
      slug,
      label,
      baseKind: 'premium_event',
    };
    const existing = state.settings.texts?.customEventTypes || [];
    if (!allEventTypes.some((t) => t.slug === slug)) {
      updateSettings({
        texts: {
          ...state.settings.texts,
          customEventTypes: [...existing, nextItem],
        },
      });
    }
    handleEventTypeSelect(nextItem);
    setNewTypeName('');
    setAddingType(false);
    showToast(`נוסף סוג חדש "${label}" — יקבל גם עמוד ארכיון נפרד באתר!`);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 800);
      setCoverImageUrl(compressed);
      showToast('התמונה נטענה והותאמה לנייד בהצלחה');
    } catch {
      showToast('לא ניתן היה לטעון את התמונה, נסי תמונה אחרת');
    }
  };

  const buildDraftObject = (): Omit<ClassSession, 'id'> & { id?: string } => {
    const selectedRoutes = routeGroups.slice(0, routeCount);
    const hasRouteGroupData = selectedRoutes.some(
      (rg) => rg.distanceKm || rg.elevationGainM || rg.allTrailsUrl || rg.gpxUrl || rg.gpxFileName
    );
    return {
      id: initialClass?.id,
      kind,
      eventTypeSlug,
      title: title.trim() || 'אימון חדש',
      description: description.trim(),
      trainerId: selectedTrainerIds[0] ?? trainers[0]?.id ?? '',
      trainerIds: selectedTrainerIds,
      trainerName: selectedTrainersLine,
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(endsAt).toISOString(),
      capacity: Math.max(1, Number(capacity) || 16),
      status: initialClass?.status ?? 'scheduled',
      isRecurring,
      recurringLabel: isRecurring ? 'חוזר שבועי' : undefined,
      coverImageUrl: coverImageUrl.trim() || undefined,
      meetingPoint: meetingPoint.trim(),
      wazeUrl: normalizeExternalUrl(wazeUrl) || wazeUrl.trim(),
      gpxFiles: [],
      routeGroups: hasRouteGroupData || routeCount > 1 ? selectedRoutes : undefined,
      registrationMode,
      landingUrl: landingUrl.trim() || undefined,
      pricingMode,
      priceRegular: priceRegular ? Number(priceRegular) : undefined,
      priceMember: priceMember ? Number(priceMember) : undefined,
      upayUrlRegular: upayUrlRegular.trim() || undefined,
      upayUrlMember: upayUrlMember.trim() || undefined,
      upayProductCodeRegular: upayProductCodeRegular.trim() || undefined,
      grantsShishitrailCount: Math.max(0, Number(grantsShishitrailCount) || 0),
      grantsShishitrailValidDays: kind === 'premium_event' ? 90 : undefined,
      cancelPolicyText: cancelPolicyText.trim() || undefined,
      featured,
      publishToApp,
      publishToWebsite,
      locationVisibleAt: locationVisibleAt ? new Date(locationVisibleAt).toISOString() : undefined,
    };
  };

  const previewPost = generateWhatsAppPost(
    { ...buildDraftObject(), id: initialClass?.id ?? 'preview' },
    state.settings.websiteUrl
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('נא להזין שם לאימון / אירוע');
      return;
    }
    const baseDraft = buildDraftObject();

    // Case 1: Bulk-editing an entire recurring training series (1 edit updates ALL upcoming occurrences!)
    if (isSeriesEdit && seriesOccurrences && seriesOccurrences.length > 1) {
      const editedStart = new Date(startsAt);
      const editedEnd = new Date(endsAt);
      const durationMs = Math.max(15 * 60000, editedEnd.getTime() - editedStart.getTime());
      const seriesKey =
        initialClass?.seriesId || `ser-${Date.now()}`;
      const stepDays = Math.max(1, repeatEveryWeeks) * 7;
      const cadenceLabel =
        repeatEveryWeeks === 1
          ? 'כל שבוע'
          : repeatEveryWeeks === 2
            ? 'כל שבועיים'
            : `כל ${repeatEveryWeeks} שבועות`;
      const activeRotLocs = useRotatingLocations
        ? rotatingLocations.slice(0, rotatingLocationsCount)
        : [];

      seriesOccurrences.forEach((occ, idx) => {
        const occStart = applySeriesCadence
          ? new Date(editedStart.getTime() + idx * stepDays * 24 * 60 * 60 * 1000)
          : new Date(occ.startsAt);
        occStart.setHours(editedStart.getHours(), editedStart.getMinutes(), 0, 0);
        const occEnd = new Date(occStart.getTime() + durationMs);

        const rotLoc =
          activeRotLocs.length > 0 ? activeRotLocs[idx % activeRotLocs.length] : undefined;
        const occMeetingPoint =
          rotLoc && rotLoc.meetingPoint.trim()
            ? rotLoc.meetingPoint.trim()
            : preservePerDateLocations
              ? occ.meetingPoint
              : baseDraft.meetingPoint;
        const occWazeUrl =
          rotLoc && rotLoc.wazeUrl.trim()
            ? normalizeExternalUrl(rotLoc.wazeUrl) || rotLoc.wazeUrl.trim()
            : rotLoc && rotLoc.meetingPoint.trim()
              ? ''
              : preservePerDateLocations
                ? occ.wazeUrl
                : baseDraft.wazeUrl;

        saveClass({
          ...baseDraft,
          id: occ.id,
          seriesId: seriesKey,
          isRecurring: true,
          recurringLabel: applySeriesCadence
            ? `אימון מחזורי (${cadenceLabel})`
            : occ.recurringLabel || 'אימון מחזורי קבוע',
          meetingPoint: occMeetingPoint,
          wazeUrl: occWazeUrl,
          startsAt: occStart.toISOString(),
          endsAt: occEnd.toISOString(),
        });
      });
      showToast(
        `עודכנו כל ${seriesOccurrences.length} המופעים בסדרה "${baseDraft.title}" בבת אחת!`
      );
      onClose();
      return;
    }

    // Case 2: Creating (or converting an existing single training into) a recurring training series!
    if (!isSeriesEdit && isRecurring && repeatWeeks > 1) {
      const baseStart = new Date(startsAt);
      const baseEnd = new Date(endsAt);
      const batchStamp = Date.now();
      const seriesKey = initialClass?.seriesId || `ser-${batchStamp}`;
      const stepDays = Math.max(1, repeatEveryWeeks) * 7;
      const cadenceLabel =
        repeatEveryWeeks === 1
          ? 'כל שבוע'
          : repeatEveryWeeks === 2
            ? 'כל שבועיים'
            : `כל ${repeatEveryWeeks} שבועות`;
      const activeRotLocs = useRotatingLocations
        ? rotatingLocations.slice(0, rotatingLocationsCount)
        : [];

      for (let i = 0; i < repeatWeeks; i += 1) {
        const s = new Date(baseStart.getTime());
        const en = new Date(baseEnd.getTime());
        s.setDate(s.getDate() + i * stepDays);
        en.setDate(en.getDate() + i * stepDays);

        const rotLoc =
          activeRotLocs.length > 0 ? activeRotLocs[i % activeRotLocs.length] : undefined;
        const occMeetingPoint =
          rotLoc && rotLoc.meetingPoint.trim() ? rotLoc.meetingPoint.trim() : baseDraft.meetingPoint;
        const occWazeUrl =
          rotLoc && rotLoc.wazeUrl.trim()
            ? normalizeExternalUrl(rotLoc.wazeUrl) || rotLoc.wazeUrl.trim()
            : rotLoc && rotLoc.meetingPoint.trim()
              ? ''
              : baseDraft.wazeUrl;

        saveClass({
          ...baseDraft,
          id: i === 0 && initialClass?.id ? initialClass.id : `cls-${batchStamp}-w${i}`,
          seriesId: seriesKey,
          startsAt: s.toISOString(),
          endsAt: en.toISOString(),
          meetingPoint: occMeetingPoint,
          wazeUrl: occWazeUrl,
          isRecurring: true,
          recurringLabel: `אימון מחזורי (${cadenceLabel})`,
        });
      }
      showToast(
        `נוצרו ${repeatWeeks} אימונים מחזוריים (${cadenceLabel}${
          useRotatingLocations ? ` · ${rotatingLocationsCount} מיקומים מתחלפים` : ''
        }) של "${baseDraft.title}"!`
      );
    } else {
      saveClass(baseDraft);
    }
    onClose();
  };

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(previewPost);
      showToast('הודעת הפרסום הועתקה! מוכנה להדבקה בוואטסאפ או בפייסבוק.');
    } catch {
      showToast('הטקסט מוכן להעתקה מהתיבה');
    }
  };

  const visibleRouteGroups = routeGroups.slice(0, routeCount);
  const activeGroup =
    visibleRouteGroups.find((rg) => rg.id === activeRouteTab) ?? visibleRouteGroups[0];

  return (
    <div className="wt-modal-backdrop" onClick={onClose}>
      <div className="wt-modal" style={{ maxWidth: 660 }} onClick={(e) => e.stopPropagation()}>
        <div className="wt-row" style={{ marginBottom: 12 }}>
          <h2 className="wt-title" style={{ fontSize: 20, margin: 0 }}>
            {isSeriesEdit
              ? `עריכת אימון מחזורי קבוע (${seriesOccurrences?.length} מופעים)`
              : initialClass
                ? 'עריכה ופרסום אירוע / אימון'
                : 'אימון או אירוע חדש'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירה"
            style={{ background: 'none', border: 0, color: 'var(--wt-text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {isSeriesEdit ? (
            <div
              className="wt-card"
              style={{
                marginBottom: 12,
                background: 'var(--wt-coral-soft)',
                borderColor: 'var(--wt-coral)',
                fontSize: 13.5,
                fontWeight: 700,
              }}
            >
              🔄 עריכה מרוכזת: כל שינוי שתבצעי כאן (שם, תיאור, שעה, מאמנים, נקודת מפגש, פרסום לאתר
              וכו׳) יחול אוטומטית על כל {seriesOccurrences?.length} המופעים הקרובים בסדרה!
            </div>
          ) : null}
          {/* 1. Dynamic Event Type Switcher (Regular / ShishiTrail / Weekly Route / Other / Custom!) */}
          <label className="wt-label" style={{ marginTop: 4 }}>
            סוג האימון / אירוע (קובע גם את עמוד הארכיון הייעודי באתר)
          </label>
          <div className="wt-pills" style={{ marginTop: 4, marginBottom: 8 }}>
            {allEventTypes.map((et) => (
              <button
                key={et.slug}
                type="button"
                className={`wt-pill ${eventTypeSlug === et.slug ? 'active' : ''}`}
                onClick={() => handleEventTypeSelect(et)}
              >
                {et.label}
              </button>
            ))}
            <button
              type="button"
              className="wt-pill"
              style={{ borderStyle: 'dashed', color: '#E4705A', borderColor: '#E4705A' }}
              onClick={() => setAddingType((v) => !v)}
            >
              + הוספת סוג אימון חדש
            </button>
          </div>
          {addingType ? (
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <input
                className="wt-input"
                placeholder="שם הסוג החדש (למשל: ריצות לילה / סדנאות מקלות / מחנות)"
                value={newTypeName}
                onChange={(e) => setNewTypeName(e.target.value)}
              />
              <button
                type="button"
                className="wt-btn wt-btn--sm"
                onClick={handleAddCustomType}
              >
                הוספה
              </button>
            </div>
          ) : null}

          {agentOpenMode !== 'closed' ? (
            <EventCopyAgent
              kind={kind}
              grantsShishitrailCount={Number(grantsShishitrailCount) || 0}
              initialOpenMode={agentOpenMode}
              onApplyDescription={(text) => {
                setDescription(text);
                showToast('התיאור עודכן! יופיע אוטומטית באפליקציה, באתר WordPress ובוואטסאפ.');
              }}
              onDismiss={() => setAgentOpenMode('closed')}
            />
          ) : null}

          {/* 2. Event Name */}
          <label className="wt-label" htmlFor="ev-title">
            שם האימון / אירוע
          </label>
          <input
            id="ev-title"
            className="wt-input"
            required
            placeholder="למשל: שישיטרייל · נחל קטלב"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          {/* 3. DATE & TIME ABOVE DESCRIPTION (per Etty's exact request!) */}
          <div className="wt-grid-2">
            <div>
              <label className="wt-label" htmlFor="ev-start">
                תאריך ושעת התחלה
              </label>
              <input
                id="ev-start"
                type="datetime-local"
                className="wt-input"
                dir="ltr"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>
            <div>
              <label className="wt-label" htmlFor="ev-end">
                תאריך ושעת סיום (גם לרב-יומי)
              </label>
              <input
                id="ev-end"
                type="datetime-local"
                className="wt-input"
                dir="ltr"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
              />
            </div>
          </div>

          {/* 3b. RECURRING SCHEDULE WITH FLEXIBLE CADENCE & ROTATING LOCATIONS (Works on New, Single Edit, AND Series Edit!) */}
          <div
            className="wt-card"
            style={{
              marginTop: 12,
              background: isRecurring || isSeriesEdit ? 'var(--wt-coral-soft)' : 'var(--wt-surface-subtle)',
              borderColor: isRecurring || isSeriesEdit ? 'var(--wt-coral)' : undefined,
            }}
          >
            {isSeriesEdit ? (
              <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>
                🔄 מחזוריות ומיקומים מתחלפים לסדרה ({seriesOccurrences?.length} מופעים)
              </div>
            ) : (
              <label className="wt-check-row" style={{ fontSize: 14, fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                />
                <span>
                  {initialClass
                    ? '🔄 הפוך לאימון מחזורי קבוע (בחירת תדירות ומיקומים מתחלפים)'
                    : '🔄 אימון מחזורי קבוע (בחירת תדירות ומיקומים מתחלפים)'}
                </span>
              </label>
            )}

            {isSeriesEdit && hasDistinctSeriesLocations ? (
              <label className="wt-check-row" style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={preservePerDateLocations}
                  onChange={(e) => setPreservePerDateLocations(e.target.checked)}
                />
                <span>
                  📍 שמור על המיקומים המתחלפים הקיימים של כל תאריך בסדרה
                </span>
              </label>
            ) : null}

            {isRecurring || isSeriesEdit ? (
              <div style={{ marginTop: isSeriesEdit ? 4 : 10, display: 'grid', gap: 10 }}>
                {isSeriesEdit ? (
                  <label className="wt-check-row" style={{ fontSize: 13.5, fontWeight: 700 }}>
                    <input
                      type="checkbox"
                      checked={applySeriesCadence}
                      onChange={(e) => setApplySeriesCadence(e.target.checked)}
                    />
                    <span>עדכן את תאריכי הסדרה לפי מחזוריות חדשה</span>
                  </label>
                ) : null}

                {(!isSeriesEdit || applySeriesCadence) ? (
                  <div className="wt-form-grid">
                    <div>
                      <label className="wt-label" htmlFor="ev-repeat-every" style={{ marginTop: 0 }}>
                        מחזוריות / תדירות חזרה
                      </label>
                      <select
                        id="ev-repeat-every"
                        className="wt-input"
                        value={repeatEveryWeeks}
                        onChange={(e) => setRepeatEveryWeeks(Number(e.target.value))}
                      >
                        <option value={1}>כל שבוע (פעם בשבוע)</option>
                        <option value={2}>כל שבועיים (דו-שבועי)</option>
                        <option value={3}>כל 3 שבועות</option>
                        <option value={4}>כל 4 שבועות (פעם בחודש)</option>
                      </select>
                    </div>
                    {!isSeriesEdit ? (
                      <div>
                        <label className="wt-label" htmlFor="ev-repeat-weeks" style={{ marginTop: 0 }}>
                          כמה מופעים ליצור קדימה?
                        </label>
                        <select
                          id="ev-repeat-weeks"
                          className="wt-input"
                          value={repeatWeeks}
                          onChange={(e) => setRepeatWeeks(Number(e.target.value))}
                        >
                          <option value={4}>4 מופעים</option>
                          <option value={6}>6 מופעים</option>
                          <option value={8}>8 מופעים (מומלץ)</option>
                          <option value={12}>12 מופעים</option>
                          <option value={16}>16 מופעים</option>
                          <option value={24}>24 מופעים</option>
                        </select>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* Live Preview of Generated Dates */}
                {startsAt && (!isSeriesEdit || applySeriesCadence) ? (
                  <div
                    style={{
                      padding: '7px 10px',
                      borderRadius: 8,
                      background: 'var(--wt-card-bg, #ffffff)',
                      fontSize: 12.5,
                      color: 'var(--wt-text)',
                    }}
                  >
                    <strong>תאריכים ראשונים לפי המחזוריות:</strong>{' '}
                    {Array.from(
                      { length: Math.min(4, isSeriesEdit ? seriesOccurrences?.length || 4 : repeatWeeks) },
                      (_, idx) => {
                        const d = new Date(startsAt);
                        d.setDate(d.getDate() + idx * repeatEveryWeeks * 7);
                        return d.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' });
                      }
                    ).join(' · ')}
                  </div>
                ) : null}

                {/* Optional Rotating Locations right inside the recurring series */}
                <div
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    background: 'var(--wt-card-bg, #ffffff)',
                    border: '1px solid var(--wt-border)',
                  }}
                >
                  <label className="wt-check-row" style={{ fontSize: 13.5, fontWeight: 700 }}>
                    <input
                      type="checkbox"
                      checked={useRotatingLocations}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setUseRotatingLocations(checked);
                        if (checked && meetingPoint.trim() && !rotatingLocations[0].meetingPoint) {
                          setRotatingLocations((prev) =>
                            prev.map((item, idx) =>
                              idx === 0
                                ? { meetingPoint: meetingPoint.trim(), wazeUrl: wazeUrl.trim() }
                                : item
                            )
                          );
                        }
                      }}
                    />
                    <span>📍 המיקום מתחלף בסבב? (הגדרת 2–4 מיקומים מתחלפים אוטומטית)</span>
                  </label>

                  {useRotatingLocations ? (
                    <div style={{ marginTop: 10 }}>
                      <label className="wt-label" style={{ marginTop: 0 }}>
                        כמה מיקומים מתחלפים בסבב?
                      </label>
                      <div className="wt-seg" style={{ marginBottom: 10 }}>
                        {([2, 3, 4] as const).map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            className={rotatingLocationsCount === cnt ? 'active' : ''}
                            onClick={() => setRotatingLocationsCount(cnt)}
                          >
                            {cnt} מיקומים
                          </button>
                        ))}
                      </div>

                      <div style={{ display: 'grid', gap: 8 }}>
                        {rotatingLocations.slice(0, rotatingLocationsCount).map((loc, idx) => (
                          <div
                            key={idx}
                            style={{
                              padding: 8,
                              borderRadius: 8,
                              background: 'var(--wt-surface-subtle)',
                              display: 'grid',
                              gap: 6,
                            }}
                          >
                            <div style={{ fontSize: 12, fontWeight: 800, color: '#E4705A' }}>
                              סבב #{idx + 1} (מופע {idx + 1}, {idx + 1 + rotatingLocationsCount}, ...)
                            </div>
                            <input
                              className="wt-input"
                              placeholder={`נקודת מפגש ${idx + 1} (למשל: חניון רקית / יער בן שמן)`}
                              value={loc.meetingPoint}
                              onChange={(e) =>
                                setRotatingLocations((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, meetingPoint: e.target.value } : item
                                  )
                                )
                              }
                            />
                            <input
                              className="wt-input"
                              dir="ltr"
                              placeholder="קישור Waze למיקום זה (אופציונלי)"
                              value={loc.wazeUrl}
                              onChange={(e) =>
                                setRotatingLocations((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, wazeUrl: e.target.value } : item
                                  )
                                )
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="wt-meta" style={{ marginTop: 0 }}>
                  כל המופעים ייווצרו/יתעדכנו בלחיצה אחת ויופיעו אוטומטית גם באפליקציה וגם באתר
                  WeTrail (כשמסומן למטה "הצג גם באתר WeTrail").
                </div>
              </div>
            ) : null}
          </div>

          {/* 4. Description + Copywriter Agent trigger */}
          <div className="wt-row" style={{ marginTop: 12, marginBottom: 6 }}>
            <label className="wt-label" htmlFor="ev-desc" style={{ margin: 0 }}>
              מלל ותיאור האירוע (יוצג באפליקציה, באתר ובוואטסאפ)
            </label>
            <button
              type="button"
              className="wt-btn wt-btn--sm"
              style={{ minHeight: 30, padding: '0 10px', fontSize: 12 }}
              onClick={() => setAgentOpenMode('questions')}
            >
              <Sparkles size={13} /> סוכן תיאור (FOMO)
            </button>
          </div>
          <textarea
            id="ev-desc"
            className="wt-textarea"
            placeholder="מרחקים, אופי השביל, קפה בסיום..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* 5. MULTI-TRAINER SELECTION IN ONE LINE + CAPACITY */}
          <div className="wt-card" style={{ marginTop: 14, marginBottom: 12 }}>
            <div className="wt-row" style={{ marginBottom: 6 }}>
              <span className="wt-title" style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Users size={15} color="#E4705A" />
                מאמנים באימון (בחירה מרובה)
              </span>
              <span className="wt-chip wt-chip--info">{selectedTrainerIds.length} נבחרו</span>
            </div>

            <div className="wt-pills" style={{ marginTop: 6, marginBottom: 8 }}>
              {trainers.map((t) => {
                const isSelected = selectedTrainerIds.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`wt-pill ${isSelected ? 'active' : ''}`}
                    onClick={() => toggleTrainer(t.id)}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {t.name.replace(/\s*\(.*?\)/g, '')}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                padding: '8px 12px',
                borderRadius: 10,
                background: 'var(--wt-surface-subtle)',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              תצוגת מאמנים בשורה אחת: <span style={{ color: '#E4705A' }}>{selectedTrainersLine}</span>
            </div>

            <label className="wt-label" htmlFor="ev-cap">
              מספר מקומות כולל
            </label>
            <input
              id="ev-cap"
              type="number"
              min={1}
              className="wt-input"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </div>

          {/* 6. UNIVERSAL ROUTE GROUPS (1 / 2 / 3 selectable routes for ANY class or event!) */}
          <div className="wt-card" style={{ marginBottom: 12, borderColor: '#E4705A' }}>
            <div className="wt-title" style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Mountain size={16} color="#E4705A" />
              מסלולי האירוע (מרחק, גובה מצטבר, AllTrails ו-GPX)
            </div>
            <div className="wt-meta" style={{ marginBottom: 10 }}>
              האם יהיה יותר ממסלול אחד? בחרי מספר מסלולים (1–3) והמערכת תפרוס את השדות בהתאם.
            </div>

            {/* Route Count Selector: 1 | 2 | 3 */}
            <label className="wt-label" style={{ marginTop: 4 }}>
              כמה מסלולים יש באירוע / אימון?
            </label>
            <div className="wt-seg" style={{ marginBottom: 12 }}>
              {([1, 2, 3] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  className={routeCount === cnt ? 'active' : ''}
                  onClick={() => handleRouteCountChange(cnt)}
                >
                  {cnt === 1 ? 'מסלול 1' : `${cnt} מסלולים`}
                </button>
              ))}
            </div>

            {/* Group Selector Tabs (shown when 2 or 3 routes selected) */}
            {routeCount > 1 ? (
              <div className="wt-seg">
                {visibleRouteGroups.map((rg) => {
                  const hasData = Boolean(
                    rg.distanceKm || rg.elevationGainM || rg.allTrailsUrl || rg.gpxUrl || rg.gpxFileName
                  );
                  return (
                    <button
                      key={rg.id}
                      type="button"
                      className={activeRouteTab === rg.id ? 'active' : ''}
                      onClick={() => setActiveRouteTab(rg.id)}
                      style={{ fontSize: 13 }}
                    >
                      {rg.label} {hasData ? '✓' : ''}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Active Group Inputs */}
            <div style={{ marginTop: 10 }}>
              <label className="wt-label" htmlFor={`rg-label-${activeGroup.id}`}>
                שם הקבוצה / המסלול
              </label>
              <input
                id={`rg-label-${activeGroup.id}`}
                className="wt-input"
                value={activeGroup.label}
                onChange={(e) => updateRouteGroup(activeGroup.id, { label: e.target.value })}
              />

              <div className="wt-grid-2">
                <div>
                  <label className="wt-label" htmlFor={`rg-dist-${activeGroup.id}`}>
                    מרחק (ק״מ)
                  </label>
                  <input
                    id={`rg-dist-${activeGroup.id}`}
                    className="wt-input"
                    dir="ltr"
                    placeholder="למשל: 10.5"
                    value={activeGroup.distanceKm}
                    onChange={(e) => updateRouteGroup(activeGroup.id, { distanceKm: e.target.value })}
                  />
                </div>
                <div>
                  <label className="wt-label" htmlFor={`rg-elev-${activeGroup.id}`}>
                    גובה מצטבר צפוי (מ׳)
                  </label>
                  <input
                    id={`rg-elev-${activeGroup.id}`}
                    className="wt-input"
                    dir="ltr"
                    placeholder="למשל: 320"
                    value={activeGroup.elevationGainM}
                    onChange={(e) =>
                      updateRouteGroup(activeGroup.id, { elevationGainM: e.target.value })
                    }
                  />
                </div>
              </div>

              <label className="wt-label" htmlFor={`rg-at-${activeGroup.id}`}>
                <Map size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
                לינק לפרופיל המסלול ב-AllTrails ({activeGroup.label})
              </label>
              <input
                id={`rg-at-${activeGroup.id}`}
                className="wt-input"
                dir="ltr"
                placeholder="https://www.alltrails.com/trail/..."
                value={activeGroup.allTrailsUrl}
                onChange={(e) => updateRouteGroup(activeGroup.id, { allTrailsUrl: e.target.value })}
              />

              <label className="wt-label" htmlFor={`rg-gpx-${activeGroup.id}`}>
                <FileUp size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
                לינק ל-GPX או העלאת קובץ GPX ({activeGroup.label})
              </label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  id={`rg-gpx-${activeGroup.id}`}
                  className="wt-input"
                  dir="ltr"
                  placeholder="https://... (קישור ל-GPX)"
                  value={activeGroup.gpxUrl}
                  onChange={(e) => updateRouteGroup(activeGroup.id, { gpxUrl: e.target.value })}
                />
                <label
                  className="wt-btn wt-btn--outline wt-btn--sm"
                  style={{ cursor: 'pointer', flex: 'none' }}
                >
                  העלאת GPX
                  <input
                    type="file"
                    accept=".gpx,application/gpx+xml,text/xml"
                    style={{ display: 'none' }}
                    onChange={(e) => handleGroupGpxUpload(activeGroup.id, e)}
                  />
                </label>
              </div>
              {activeGroup.gpxFileName ? (
                <div className="wt-row" style={{ marginTop: 6, fontSize: 12 }}>
                  <span className="wt-chip wt-chip--ok">קובץ צורף: {activeGroup.gpxFileName}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateRouteGroup(activeGroup.id, {
                        gpxFileName: undefined,
                        gpxContent: undefined,
                      })
                    }
                    style={{ background: 'none', border: 0, color: '#b42318', fontSize: 12 }}
                  >
                    הסר קובץ
                  </button>
                </div>
              ) : null}
            </div>

            {/* Compact summary strip when 2 or 3 routes selected */}
            {routeCount > 1 ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${routeCount}, 1fr)`,
                  gap: 6,
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: '1px solid var(--wt-border)',
                }}
              >
                {visibleRouteGroups.map((rg) => (
                  <div
                    key={`sum-${rg.id}`}
                    onClick={() => setActiveRouteTab(rg.id)}
                    style={{
                      cursor: 'pointer',
                      padding: '6px 8px',
                      borderRadius: 10,
                      background:
                        activeRouteTab === rg.id ? 'var(--wt-coral-soft)' : 'var(--wt-surface-subtle)',
                      border:
                        activeRouteTab === rg.id
                          ? '1px solid var(--wt-coral)'
                          : '1px solid var(--wt-border)',
                      textAlign: 'center',
                      fontSize: 11,
                    }}
                  >
                    <div style={{ fontWeight: 800 }}>{rg.label}</div>
                    <div className="wt-meta" style={{ marginTop: 2, fontSize: 11 }}>
                      {rg.distanceKm ? `${rg.distanceKm} ק״מ` : '—'}
                      {rg.elevationGainM ? ` · ${rg.elevationGainM} מ׳+` : ''}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* 7. Image + Meeting Point + Waze + Extra GPX */}
          <div className="wt-card" style={{ background: 'var(--wt-surface-subtle)' }}>
            <div className="wt-title" style={{ fontSize: 15, marginBottom: 4 }}>
              תמונה, נקודת מפגש ו-Waze
            </div>
            <div className="wt-meta" style={{ marginTop: 0 }}>
              נקודת המפגש וה-Waze נשארים נעולים באפליקציה למנויים ולזכאים בלבד — ולא נשלחים לאתר הציבורי.
            </div>

            <label className="wt-label" htmlFor="ev-img">
              <Image size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
              תמונת אירוע (קישור או העלאה מהנייד/מחשב)
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="ev-img"
                className="wt-input"
                dir="ltr"
                placeholder="https://..."
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
              />
              <label
                className="wt-btn wt-btn--outline wt-btn--sm"
                style={{ cursor: 'pointer', flex: 'none' }}
              >
                העלאה
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleImageUpload}
                />
              </label>
            </div>
            {coverImageUrl ? (
              <img
                src={coverImageUrl}
                alt="תצוגה מקדימה"
                className="wt-cover"
                style={{ marginTop: 8, height: 110 }}
              />
            ) : null}

            <label className="wt-label" htmlFor="ev-mp">
              נקודת מפגש (לזכאים בלבד)
            </label>
            <input
              id="ev-mp"
              className="wt-input"
              placeholder="למשל: חניון הסטף העליון"
              value={meetingPoint}
              onChange={(e) => setMeetingPoint(e.target.value)}
            />

            <label className="wt-label" htmlFor="ev-waze">
              <Navigation size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
              קישור Waze (לזכאים בלבד)
            </label>
            <input
              id="ev-waze"
              className="wt-input"
              dir="ltr"
              placeholder="https://waze.com/ul?..."
              value={wazeUrl}
              onChange={(e) => setWazeUrl(e.target.value)}
            />
          </div>

          {/* Premium Event Pricing + Flexible ShishiTrail Gifts */}
          {kind === 'premium_event' ? (
            <div className="wt-card" style={{ marginTop: 12 }}>
              <div className="wt-title" style={{ fontSize: 15 }}>
                הרשמה, תמחור UPay ומתנות שישיטרייל
              </div>

              <label className="wt-label">סוג הרשמה</label>
              <div className="wt-seg">
                <button
                  type="button"
                  className={registrationMode === 'in_app' ? 'active' : ''}
                  onClick={() => setRegistrationMode('in_app')}
                >
                  באפליקציה (UPay)
                </button>
                <button
                  type="button"
                  className={registrationMode === 'external' ? 'active' : ''}
                  onClick={() => setRegistrationMode('external')}
                >
                  בעמוד הנחיתה באתר
                </button>
              </div>

              <label className="wt-label" htmlFor="ev-landing">
                קישור לדף הנחיתה באתר WeTrail
              </label>
              <input
                id="ev-landing"
                className="wt-input"
                dir="ltr"
                placeholder="https://wetrail.co.il/..."
                value={landingUrl}
                onChange={(e) => setLandingUrl(e.target.value)}
              />

              <label className="wt-label" htmlFor="ev-gifts">
                <Gift size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
                כמה מתנות שישיטרייל מוענקות ברכישת האירוע? (גמיש לכל אירוע)
              </label>
              <input
                id="ev-gifts"
                type="number"
                min={0}
                max={50}
                className="wt-input"
                value={grantsShishitrailCount}
                onChange={(e) => setGrantsShishitrailCount(e.target.value)}
              />

              <div className="wt-grid-2">
                <div>
                  <label className="wt-label" htmlFor="ev-pr">
                    מחיר רגיל (₪)
                  </label>
                  <input
                    id="ev-pr"
                    type="number"
                    className="wt-input"
                    value={priceRegular}
                    onChange={(e) => setPriceRegular(e.target.value)}
                  />
                </div>
                <div>
                  <label className="wt-label" htmlFor="ev-pm">
                    מחיר מנוי (₪)
                  </label>
                  <input
                    id="ev-pm"
                    type="number"
                    className="wt-input"
                    value={priceMember}
                    onChange={(e) => setPriceMember(e.target.value)}
                  />
                </div>
              </div>

              <label className="wt-label" htmlFor="ev-upay-reg">
                קישור דף תשלום UPay (מחיר רגיל)
              </label>
              <input
                id="ev-upay-reg"
                className="wt-input"
                dir="ltr"
                value={upayUrlRegular}
                onChange={(e) => setUpayUrlRegular(e.target.value)}
              />

              <label className="wt-label" htmlFor="ev-upay-mem">
                קישור דף תשלום UPay (מחיר מנוי)
              </label>
              <input
                id="ev-upay-mem"
                className="wt-input"
                dir="ltr"
                value={upayUrlMember}
                onChange={(e) => setUpayUrlMember(e.target.value)}
              />

              <label className="wt-label" htmlFor="ev-upay-code">
                קוד מוצר UPay (לזיהוי אוטומטי ב-Webhook)
              </label>
              <input
                id="ev-upay-code"
                className="wt-input"
                dir="ltr"
                placeholder="UPAY-EVENT-..."
                value={upayProductCodeRegular}
                onChange={(e) => setUpayProductCodeRegular(e.target.value)}
              />

              <label className="wt-label" htmlFor="ev-cancel-policy">
                מדיניות ביטול מותאמת (לאירוע רב-יומי)
              </label>
              <input
                id="ev-cancel-policy"
                className="wt-input"
                placeholder="למשל: ביטול מלא עד 7 ימים לפני האירוע"
                value={cancelPolicyText}
                onChange={(e) => setCancelPolicyText(e.target.value)}
              />
            </div>
          ) : null}

          {/* Landing Page Link for ShishiTrail as well (shared language with WeTrail website) */}
          {kind === 'shishitrail' ? (
            <div className="wt-card" style={{ marginTop: 14 }}>
              <label className="wt-label" htmlFor="ev-shishi-landing" style={{ marginTop: 0 }}>
                קישור לדף הנחיתה באתר WeTrail (אופציונלי · שפה משותפת אתר ↔ אפליקציה)
              </label>
              <input
                id="ev-shishi-landing"
                className="wt-input"
                dir="ltr"
                placeholder="https://wetrail.co.il/..."
                value={landingUrl}
                onChange={(e) => setLandingUrl(e.target.value)}
              />
            </div>
          ) : null}

          {/* Dedicated Registration Webhook URL for this specific event */}
          {title.trim() ? (
            <div className="wt-card" style={{ marginTop: 14, background: 'var(--wt-surface-subtle)' }}>
              <div className="wt-title" style={{ fontSize: 13.5, marginBottom: 4 }}>
                🔗 כתובת Webhook ייעודית לטופס של "{title.trim()}" (Google Sheets + מייל Push)
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <code dir="ltr" style={{ fontSize: 11.5, wordBreak: 'break-all', flex: 1 }}>
                  {`https://we-trail-app.vercel.app/api/event-registration?event=${encodeURIComponent(
                    title.trim()
                  )}`}
                </code>
                <button
                  type="button"
                  className="wt-btn wt-btn--outline wt-btn--sm"
                  onClick={async () => {
                    const url = `https://we-trail-app.vercel.app/api/event-registration?event=${encodeURIComponent(
                      title.trim()
                    )}`;
                    try {
                      await navigator.clipboard.writeText(url);
                      showToast('כתובת ה-Webhook של האירוע הועתקה!');
                    } catch {
                      showToast('העתיקי את הכתובת מהתיבה');
                    }
                  }}
                >
                  <Copy size={13} /> העתקה
                </button>
              </div>
            </div>
          ) : null}

          {/* ONE-TOUCH MULTI-CHANNEL PUBLISHING PANEL */}
          <div className="wt-card wt-card--navy" style={{ marginTop: 14 }}>
            <div className="wt-title" style={{ fontSize: 15, marginBottom: 8 }}>
              פרסום בנגיעה אחת · שפה משותפת אתר ↔ WeTrailApp
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label className="wt-check-row" style={{ fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={publishToApp}
                  onChange={(e) => setPublishToApp(e.target.checked)}
                />
                <Smartphone size={15} color="#E4705A" />
                <span>הצג באפליקציית WeTrailApp (Waze, AllTrails ו-GPX לזכאים בלבד)</span>
              </label>

              <label className="wt-check-row" style={{ fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={publishToWebsite}
                  onChange={(e) => setPublishToWebsite(e.target.checked)}
                />
                <Globe size={15} color="#E4705A" />
                <span>שפה משותפת · הצג גם באתר WeTrail (דפי נחיתה / אירועים לא בשגרה ושישיטרייל)</span>
              </label>

              <label className="wt-check-row" style={{ fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <span>⭐ הדגש והצג בצבע בולט בראש עמוד "מידע כללי" (ובראש דף הבית)</span>
              </label>

              {kind !== 'premium_event' ? (
                <label className="wt-check-row" style={{ fontSize: 14 }}>
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                  />
                  <span>סמן כאימון שבועי חוזר</span>
                </label>
              ) : null}

              <div>
                <label className="wt-label" htmlFor="ev-loc-vis" style={{ color: '#CFCBEA' }}>
                  תזמון חשיפת מיקום, Waze ומסלולים באפליקציה (אופציונלי – ריק = חשיפה מיידית לזכאים)
                </label>
                <input
                  id="ev-loc-vis"
                  type="datetime-local"
                  className="wt-input"
                  dir="ltr"
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    borderColor: 'rgba(255,255,255,0.25)',
                  }}
                  value={locationVisibleAt}
                  onChange={(e) => setLocationVisibleAt(e.target.value)}
                />
              </div>

              {/* Ready WhatsApp / Social Post Preview */}
              <div
                style={{
                  marginTop: 6,
                  padding: 12,
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.08)',
                  fontSize: 12,
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.5,
                  color: '#f4f2ff',
                }}
              >
                <div style={{ fontWeight: 800, color: '#E4705A', marginBottom: 6 }}>
                  הודעה מוכנה להפצה (וואטסאפ / רשתות):
                </div>
                {previewPost}
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="wt-btn wt-btn--sm" onClick={handleCopyWhatsApp}>
                    <Copy size={13} />
                    העתק הודעה
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(previewPost)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="wt-btn wt-btn--sm"
                    style={{ background: '#25D366', color: '#0b2e13' }}
                  >
                    <MessageCircle size={13} />
                    שלח לוואטסאפ
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button type="submit" className="wt-btn">
              <Send size={16} />
              שמור ופרסם לערוצים שנבחרו
            </button>
            <button
              type="button"
              className="wt-btn wt-btn--outline"
              style={{ width: 'auto' }}
              onClick={onClose}
            >
              ביטול
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
