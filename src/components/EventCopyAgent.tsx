import React, { useState } from 'react';
import { Check, RefreshCw, Sparkles, X } from 'lucide-react';
import type { ClassKind } from '../types/wetrail';
import { generateEventCopy } from '../utils/copyAgent';

interface Props {
  kind: ClassKind;
  grantsShishitrailCount?: number;
  initialOpenMode?: 'prompt' | 'questions';
  onApplyDescription: (text: string) => void;
  onDismiss: () => void;
}

const WEATHER_PRESETS = ['קריר ומושלם', 'חם ויבש', 'גשם קל ובוץ', 'זריחה צלולה', 'רוח נעימה'];
const VIBE_PRESETS = [
  'עליות שורפות',
  'קצב חברתי ורגוע',
  'נוף פסיכי בשטח',
  'טכניקת שבילים',
  'שחרור אחרי שבוע קשוח',
];

export const EventCopyAgent: React.FC<Props> = ({
  kind,
  grantsShishitrailCount,
  initialOpenMode = 'prompt',
  onApplyDescription,
  onDismiss,
}) => {
  const [stage, setStage] = useState<'prompt' | 'questions' | 'result'>(initialOpenMode);
  const [area, setArea] = useState('');
  const [weather, setWeather] = useState('');
  const [instructions, setInstructions] = useState('');
  const [vibe, setVibe] = useState('');
  const [generated, setGenerated] = useState<string>('');
  const [lastIdx, setLastIdx] = useState<number | undefined>(undefined);

  const handleGenerate = () => {
    const res = generateEventCopy(
      {
        area,
        weather,
        instructions,
        vibe,
        kind,
        grantsShishitrailCount,
      },
      lastIdx
    );
    setGenerated(res.text);
    setLastIdx(res.variantIndex);
    setStage('result');
  };

  if (stage === 'prompt') {
    return (
      <div
        className="wt-card wt-card--navy"
        style={{
          marginTop: 12,
          marginBottom: 12,
          border: '1.5px solid #E4705A',
        }}
      >
        <div className="wt-row" style={{ alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Sparkles size={20} color="#E4705A" style={{ flex: 'none', marginTop: 2 }} />
            <div>
              <div className="wt-title" style={{ fontSize: 16 }}>
                סוכן התוכן של WeTrail
              </div>
              <div className="wt-meta" style={{ marginTop: 4 }}>
                רוצה המלצה מקורית לתיאור האימון / האירוע? אשאל 4 שאלות קצרות ואנסח לך 3 משפטים
                בסגנון <strong>ציני, חברתי ועם FOMO</strong> שיתעדכנו בכל ערוצי הפרסום!
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="סגירה"
            style={{ background: 'none', border: 0, color: '#CFCBEA' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="wt-btn wt-btn--sm"
            onClick={() => setStage('questions')}
          >
            <Sparkles size={14} /> כן, תמליץ לי על מלל!
          </button>
          <button
            type="button"
            className="wt-btn wt-btn--sm"
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.2)',
            }}
            onClick={onDismiss}
          >
            לא תודה, אכתוב לבד
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="wt-card wt-card--navy"
      style={{
        marginTop: 12,
        marginBottom: 12,
        border: '1.5px solid #E4705A',
      }}
    >
      <div className="wt-row" style={{ marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={18} color="#E4705A" />
          <span className="wt-title" style={{ fontSize: 16 }}>
            סוכן התוכן של WeTrail · 4 שאלות קצרות
          </span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="סגירה"
          style={{ background: 'none', border: 0, color: '#CFCBEA' }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Question 1 */}
      <label className="wt-label" htmlFor="ag-area" style={{ color: '#CFCBEA' }}>
        1. באיזה אזור / שביל מתקיים האירוע?
      </label>
      <input
        id="ag-area"
        className="wt-input"
        style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.24)' }}
        placeholder="למשל: יער בן שמן, הסטף, הכרמל, מכתש רמון..."
        value={area}
        onChange={(e) => setArea(e.target.value)}
      />

      {/* Question 2 */}
      <label className="wt-label" htmlFor="ag-weather" style={{ color: '#CFCBEA' }}>
        2. מה מזג האוויר הצפוי?
      </label>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
        {WEATHER_PRESETS.map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => setWeather(w)}
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.22)',
              background: weather === w ? '#E4705A' : 'rgba(255,255,255,0.08)',
              color: weather === w ? '#110840' : '#fff',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {w}
          </button>
        ))}
      </div>
      <input
        id="ag-weather"
        className="wt-input"
        style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.24)' }}
        placeholder="או הקלידי מזג אוויר חופשי..."
        value={weather}
        onChange={(e) => setWeather(e.target.value)}
      />

      {/* Question 3 */}
      <label className="wt-label" htmlFor="ag-inst" style={{ color: '#CFCBEA' }}>
        3. יש הנחיות מיוחדות לציוד או התארגנות?
      </label>
      <input
        id="ag-inst"
        className="wt-input"
        style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.24)' }}
        placeholder="למשל: פנס ראש חובה, 1.5 ליטר מים, וסט ריצה, חולצה להחלפה..."
        value={instructions}
        onChange={(e) => setInstructions(e.target.value)}
      />

      {/* Question 4 */}
      <label className="wt-label" htmlFor="ag-vibe" style={{ color: '#CFCBEA' }}>
        4. מה הווייב / הטוויסט של האימון הפעם?
      </label>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
        {VIBE_PRESETS.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setVibe(v)}
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.22)',
              background: vibe === v ? '#E4705A' : 'rgba(255,255,255,0.08)',
              color: vibe === v ? '#110840' : '#fff',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <input
        id="ag-vibe"
        className="wt-input"
        style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.24)' }}
        placeholder="או הוסיפי אופי משלך..."
        value={vibe}
        onChange={(e) => setVibe(e.target.value)}
      />

      <button
        type="button"
        className="wt-btn"
        style={{ marginTop: 14, minHeight: 44 }}
        onClick={handleGenerate}
      >
        <Sparkles size={16} />
        {stage === 'result' ? 'צור המלצה חדשה (שונה לגמרי)' : 'צור המלצה לתיאור (3 משפטים)'}
      </button>

      {stage === 'result' && generated ? (
        <div
          style={{
            marginTop: 14,
            padding: 14,
            borderRadius: 14,
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(228,112,90,0.55)',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, color: '#E4705A', marginBottom: 6 }}>
            ההמלצה של הסוכן (3 משפטים · ציני, חברתי + FOMO):
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.65, color: '#fff' }}>{generated}</div>

          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="wt-btn wt-btn--sm"
              onClick={() => {
                onApplyDescription(generated);
                onDismiss();
              }}
            >
              <Check size={15} />
              אמץ לתיאור האירוע (יעודכן בכל הערוצים)
            </button>
            <button
              type="button"
              className="wt-btn wt-btn--sm"
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
              onClick={handleGenerate}
            >
              <RefreshCw size={14} />
              תן גרסה אחרת
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
