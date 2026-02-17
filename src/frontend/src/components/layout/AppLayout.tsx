import { Outlet } from '@tanstack/react-router';
import { SidebarNav } from './SidebarNav';
import { UserMenu } from '../auth/UserMenu';
import { ProfileSetupModal } from '../auth/ProfileSetupModal';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Loader2 } from 'lucide-react';

export function AppLayout() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const isAuthenticated = !!identity;

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (profileLoading || !isFetched) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen flex bg-background">
        <SidebarNav />
        <div className="flex-1 flex flex-col">
          <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src="/assets/generated/automation-agency-logo.dim_512x512.png" alt="Logo" className="h-8 w-8" />
                <span className="text-lg font-semibold text-foreground">Automation Agency</span>
              </div>
              <UserMenu />
            </div>
          </header>
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
      <ProfileSetupModal open={showProfileSetup} />
    </>
  );
}
