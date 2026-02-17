import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Loader2 } from 'lucide-react';

export function IndexRouteGatePage() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const navigate = useNavigate();

  useEffect(() => {
    // Only redirect once initialization is complete
    if (!isInitializing) {
      if (isAuthenticated) {
        navigate({ to: '/dashboard' });
      } else {
        navigate({ to: '/auth' });
      }
    }
  }, [isAuthenticated, isInitializing, navigate]);

  // Show loading state while initializing
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}
