import React, { useEffect, useState } from 'react';
import { WeTrailProvider, useWeTrail } from './context/WeTrailContext';
import { DemoRoleBar } from './components/DemoRoleBar';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { AuthScreen } from './pages/member/AuthScreen';
import { MemberOnboardingScreen } from './pages/member/MemberOnboardingScreen';
import { HealthDeclarationScreen } from './pages/member/HealthDeclarationScreen';
import { MemberApp } from './pages/member/MemberApp';
import { AdminApp } from './pages/admin/AdminApp';
import { getMemberHealthDeclaration } from './services/wetrailEngine';
import { isMemberProfileComplete } from './utils/validators';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'שגיאה זמנית בטעינת המסך' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="wt-auth-screen"
          style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 16 }}
        >
          <img src="/icons/wetrail-logo.png" alt="WeTrail" style={{ height: 52 }} />
          <div style={{ fontSize: 18, fontWeight: 800 }}>משהו נתקע רגע בטעינה</div>
          <div style={{ color: '#CFCBEA', fontSize: 13 }}>{this.state.message}</div>
          <button
            type="button"
            className="wt-btn"
            style={{ maxWidth: 260 }}
            onClick={() => window.location.reload()}
          >
            רענון אפליקציה
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const WeTrailRouter: React.FC = () => {
  const { state, currentUser, isLiveSyncing, toast, showToast } = useWeTrail();
  const [viewMode, setViewMode] = useState<'member' | 'admin'>('member');
  const [dismissedFirstHealth, setDismissedFirstHealth] = useState(false);

  // Celebratory toast when returning from a completed UPay payment
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('payment') === 'success') {
        showToast('🎉 התשלום התקבל בהצלחה ב-UPay! הגישה והזכאות שלך מתעדכנות אוטומטית.');
        url.searchParams.delete('payment');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch {
      // ignore URL parsing error
    }
  }, [showToast]);

  // Automatically open Admin/Coach view when switching to Admin or Trainer
  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role === 'admin' || currentUser.role === 'trainer') {
      setViewMode('admin');
    } else {
      setViewMode('member');
    }
    setDismissedFirstHealth(false);
  }, [currentUser?.id, currentUser?.role]);

  const needsRegistration =
    currentUser && currentUser.role === 'member' && !isMemberProfileComplete(currentUser);

  const needsInitialHealth =
    currentUser &&
    currentUser.role === 'member' &&
    !needsRegistration &&
    !dismissedFirstHealth &&
    !getMemberHealthDeclaration(state, currentUser.id);

  return (
    <>
      <DemoRoleBar />
      <PwaInstallBanner />
      {toast ? (
        <div className="wt-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}

      {isLiveSyncing && !currentUser ? (
        <div
          className="wt-auth-screen"
          style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 18 }}
        >
          <img
            src="/icons/wetrail-logo.png"
            alt="WeTrail"
            style={{ height: 56, width: 'auto', display: 'block' }}
          />
          <div style={{ color: '#CFCBEA', fontSize: 15, fontWeight: 600 }}>
            מאמת התחברות ובודק סטטוס מנוי...
          </div>
        </div>
      ) : !currentUser ? (
        <AuthScreen />
      ) : needsRegistration ? (
        <MemberOnboardingScreen onComplete={() => undefined} />
      ) : needsInitialHealth ? (
        <HealthDeclarationScreen
          onComplete={() => setDismissedFirstHealth(true)}
          onSkip={() => setDismissedFirstHealth(true)}
        />
      ) : (currentUser.role === 'admin' || currentUser.role === 'trainer') && viewMode === 'admin' ? (
        <AdminApp key={currentUser.id} onSwitchToMember={() => setViewMode('member')} />
      ) : (
        <MemberApp
          key={currentUser.id}
          onSwitchToAdmin={
            currentUser.role !== 'member' ? () => setViewMode('admin') : undefined
          }
        />
      )}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AppErrorBoundary>
      <WeTrailProvider>
        <WeTrailRouter />
      </WeTrailProvider>
    </AppErrorBoundary>
  );
};

export default App;
