import React from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { useWeTrail } from '../context/WeTrailContext';
import { API_MODE } from '../services/supabaseClient';

export const DemoRoleBar: React.FC = () => {
  const { state, currentUser, switchDemoUser, resetDemoData, theme, toggleTheme } = useWeTrail();

  if (API_MODE !== 'mock') return null;

  const quickButtons = [
    { id: 'm-admin-etty', label: '👑 מנהלת (עטי)' },
    { id: 'm-trainer-yael', label: '🏃 מאמן (יעל בר)' },
    { id: 'm-noa', label: '👤 מתאמן (נועה)' },
    { id: 'm-oren', label: '🔒 נעול (אורן)' },
  ];

  return (
    <div className="wt-demo-bar" role="region" aria-label="סרגל בדיקה והדגמה">
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ color: '#E4705A', fontWeight: 800, marginLeft: 4 }}>מצב דמו:</span>
        {quickButtons.map((btn) => {
          const isActive = currentUser?.id === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => switchDemoUser(btn.id)}
              style={{
                background: isActive ? '#E4705A' : 'rgba(255,255,255,0.12)',
                color: isActive ? '#110840' : '#fff',
                border: isActive ? '1px solid #E4705A' : '1px solid rgba(255,255,255,0.2)',
                borderRadius: 999,
                padding: '4px 10px',
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              {btn.label}
            </button>
          );
        })}

        <select
          id="demo-user-select"
          aria-label="בחירת משתמש דמו נוסף"
          value={currentUser?.id ?? '__logout__'}
          onChange={(e) => switchDemoUser(e.target.value)}
        >
          <option value="__logout__">🔒 מסך כניסה (OTP)</option>
          <optgroup label="ניהול ומאמנים">
            {state.members
              .filter((m) => m.role !== 'member')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.role === 'admin' ? '👑' : '🏃'} {m.name}
                </option>
              ))}
          </optgroup>
          <optgroup label="מתאמנים">
            {state.members
              .filter((m) => m.role === 'member')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  👤 {m.name}
                </option>
              ))}
          </optgroup>
        </select>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button
          type="button"
          onClick={toggleTheme}
          title="החלפת ערכת נושא (בהיר / כהה)"
          style={{
            background: 'rgba(255,255,255,0.12)',
            color: '#fff',
            border: 0,
            borderRadius: 8,
            padding: '4px 8px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
          {theme === 'light' ? 'כהה' : 'בהיר'}
        </button>
        <button
          type="button"
          onClick={resetDemoData}
          title="איפוס נתוני דמו"
          style={{
            background: 'rgba(255,255,255,0.12)',
            color: '#fff',
            border: 0,
            borderRadius: 8,
            padding: '4px 8px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          <RotateCcw size={13} />
          איפוס
        </button>
      </div>
    </div>
  );
};
