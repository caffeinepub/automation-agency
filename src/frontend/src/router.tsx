import {
  createRootRouteWithContext,
  createRoute,
  Outlet,
  redirect
} from '@tanstack/react-router';
import { AppLayout } from './components/layout/AppLayout';
import { AuthLandingPage } from './pages/AuthLandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ClientsPage } from './pages/ClientsPage';
import { ClientDetailPage } from './pages/ClientDetailPage';
import { WorkflowsPage } from './pages/WorkflowsPage';
import { WorkflowDetailPage } from './pages/WorkflowDetailPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { RunsPage } from './pages/RunsPage';
import { SettingsPage } from './pages/SettingsPage';
import type { Status } from './hooks/useInternetIdentity';

interface RouterContext {
  isAuthenticated: boolean;
  loginStatus: Status;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: () => <Outlet />
});

const authLandingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth',
  component: AuthLandingPage
});

const appLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app',
  component: AppLayout,
  beforeLoad: ({ context }) => {
    if (!context.isAuthenticated && context.loginStatus !== 'initializing') {
      throw redirect({ to: '/auth' });
    }
  }
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: ({ context }) => {
    if (!context.isAuthenticated && context.loginStatus !== 'initializing') {
      throw redirect({ to: '/auth' });
    } else if (context.isAuthenticated) {
      throw redirect({ to: '/dashboard' });
    }
  }
});

const dashboardRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/dashboard',
  component: DashboardPage
});

const clientsRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/clients',
  component: ClientsPage
});

const clientDetailRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/clients/$clientId',
  component: ClientDetailPage
});

const workflowsRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/workflows',
  component: WorkflowsPage
});

const workflowDetailRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/workflows/$clientId/$workflowId',
  component: WorkflowDetailPage
});

const templatesRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/templates',
  component: TemplatesPage
});

const runsRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/runs',
  component: RunsPage
});

const settingsRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/settings',
  component: SettingsPage
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  authLandingRoute,
  appLayoutRoute.addChildren([
    dashboardRoute,
    clientsRoute,
    clientDetailRoute,
    workflowsRoute,
    workflowDetailRoute,
    templatesRoute,
    runsRoute,
    settingsRoute
  ])
]);
