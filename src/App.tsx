import React, { useEffect, useState } from 'react';
import { WeTrailProvider, useWeTrail } from './context/WeTrailContext';
import { DemoRoleBar } from './components/DemoRoleBar';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { AuthScreen } from './pages/member/AuthScreen';
import { HealthDeclarationScreen } from './pages/member/HealthDeclarationScreen';
import { MemberApp } from './pages/member/MemberApp';
import { AdminApp } from './pages/admin/AdminApp';
import { getMemberHealthDeclaration } from './services/wetrailEngine';

const WeTrailRouter: React.FC = () => {
  const { state, currentUser, toast } = useWeTrail();
  const [viewMode, setViewMode] = useState<'member' | 'admin'>('member');
  const [dismissedFirstHealth, setDismissedFirstHealth] = useState(false);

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

  const needsInitialHealth =
    currentUser &&
    currentUser.role === 'member' &&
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

      {!currentUser ? (
        <AuthScreen />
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
    <WeTrailProvider>
      <WeTrailRouter />
    </WeTrailProvider>
  );
};

export default App;
