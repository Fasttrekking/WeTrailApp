import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'wetrail_pwa_banner_dismissed';

export const PwaInstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISS_KEY) === '1');

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua);
    setIsIos(ios);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone || dismissed) return null;
  if (!deferredPrompt && !isIos) return null;

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem(DISMISS_KEY, '1');
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null);
      handleDismiss();
    }
  };

  return (
    <div
      style={{
        background: '#1D1659',
        color: '#fff',
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        fontSize: 13,
        borderBottom: '1px solid rgba(228,112,90,0.3)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Smartphone size={16} color="#E4705A" style={{ flex: 'none' }} />
        <span>
          {deferredPrompt
            ? 'התקיני את WeTrail על מסך הבית לגישה מהירה בשטח'
            : 'להתקנה באייפון: לחצי על שיתוף ⬆️ ובחרי "הוסף למסך הבית"'}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 'none' }}>
        {deferredPrompt ? (
          <button
            type="button"
            className="wt-btn wt-btn--sm"
            style={{ minHeight: 32, padding: '0 10px', fontSize: 12 }}
            onClick={handleInstall}
          >
            <Download size={13} /> התקנה
          </button>
        ) : null}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="סגירה"
          style={{ background: 'none', border: 0, color: '#CFCBEA' }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};
