import { RouterProvider, createRouter, createHashHistory } from '@tanstack/react-router';
import { routeTree } from './router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

const hashHistory = createHashHistory();

// Create router with initial context
const router = createRouter({
  routeTree,
  history: hashHistory,
  context: { isAuthenticated: false, loginStatus: 'initializing' as const },
  defaultNotFoundComponent: () => {
    // This should never be reached due to notFoundComponent on rootRoute
    // but provides a fallback just in case
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Page not found</p>
      </div>
    );
  }
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;

  // Update router context when authentication state changes
  router.update({
    context: { isAuthenticated, loginStatus }
  });

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
