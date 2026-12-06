import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router';
import { routes } from 'vue-router/auto-routes';
import DefaultLayout from '@/layouts/default.vue';
import {
  useUserStore,
  useFunctions,
  useNavigationStore,
  useVisualStore,
} from '@lakekeeper/console-components';
import * as env from '../app.config';

import NotFound from '@/pages/notfound.vue';

const baseUrlPrefix = `${env.baseUrlPrefix}/ui/`;

const router = createRouter({
  history: createWebHistory(baseUrlPrefix),
  routes: [
    {
      path: '/',
      component: DefaultLayout,
      children: [
        ...routes,
        // The SQL page's old address (LoQE), kept for bookmarks and saved locations.
        { path: '/loqe', redirect: '/sql' },
        {
          path: '/:catchAll(.*)*',
          component: NotFound,
        },
      ],
    },
  ],
});

router.afterEach((to: RouteLocationNormalized) => {
  // Don't store these paths as the last visited location to prevent unwanted restoration after login
  const excludedPaths = ['/server-offline', '/login', '/callback', '/logout', '/no-access'];
  if (excludedPaths.includes(to.path)) {
    return;
  }

  const navigationStore = useNavigationStore();
  navigationStore.updateCurrentLocation({
    path: to.fullPath,
    params: to.params,
    query: to.query,
  });
});

// Workaround for https://github.com/vitejs/vite/issues/11804
router.onError((err: any, to: any) => {
  if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
    if (!localStorage.getItem('vuetify:dynamic-reload')) {
      localStorage.setItem('vuetify:dynamic-reload', 'true');
      // `fullPath` is relative to the router base; `href` includes it.
      location.assign(router.resolve(to.fullPath).href);
    } else {
      console.error('Dynamic import error, reloading page did not fix it', err);
    }
  } else {
    console.error(err);
  }
});

router.isReady().then(() => {
  localStorage.removeItem('vuetify:dynamic-reload');
});

router.beforeEach(async (to: any, from: any, next: any) => {
  const userStorage = useUserStore();
  const functions = useFunctions({
    icebergCatalogUrl: env.icebergCatalogUrl,
    idpAuthority: env.idpAuthority,
    idpClientId: env.idpClientId,
    idpRedirectPath: env.idpRedirectPath,
    idpScope: env.idpScope,
    idpResource: env.idpResource,
    idpTokenType: env.idpTokenType,
    idpLogoutRedirectPath: env.idpLogoutRedirectPath,
    enabledAuthentication: env.enabledAuthentication,
    enabledPermissions: env.enabledPermissions,
    baseUrlPrefix: env.baseUrlPrefix,
  });

  const visualStore = useVisualStore();

  function goOffline(error: any, errorCode?: number) {
    const code =
      errorCode ??
      error?.error?.code ??
      error?.status ??
      error?.response?.status ??
      error?.statusCode ??
      error?.code ??
      0;
    const message = error?.error?.message ?? error?.message ?? error?.statusText ?? 'Unknown error';
    visualStore.setOfflineReason({ statusCode: code, message, timestamp: Date.now() });
    return next('/server-offline');
  }

  // A 403 on /management/v1/info means the user is authenticated but has no access
  // to this instance at all — route them to the dedicated No-Access page.
  function isNoInstanceAccess(code: number) {
    return code === 403 && env.enabledAuthentication && userStorage.isAuthenticated;
  }

  // If authentication is disabled, redirect auth-related paths to home
  if (!env.enabledAuthentication) {
    if (to.path === '/login' || to.path === '/callback' || to.path === '/logout') {
      return next('/');
    }
  }

  // Allow these paths without any server checks (only when auth is enabled)
  if (
    to.path === '/server-offline' ||
    (env.enabledAuthentication &&
      (to.path === '/logout' ||
        to.path === '/login' ||
        to.path === '/callback' ||
        to.path === '/no-access'))
  ) {
    // Special case: if navigating TO /server-offline FROM /callback, this might be
    // console-components restoring a previous location during the auth race condition
    // Run server check with retries instead of allowing it through
    if (to.path === '/server-offline' && from.path === '/callback' && env.enabledAuthentication) {
      // Fall through to server check below
    } else {
      return next();
    }
  }

  let serverInfo;
  try {
    serverInfo = await functions.getServerInfo();

    // Check if serverInfo is empty or null (server offline)
    // If coming from /callback, retry before giving up (race condition with auth token setup)
    if (!serverInfo && from.path === '/callback' && env.enabledAuthentication) {
      const delays = [100, 300, 500]; // Progressive delays in ms

      for (const delay of delays) {
        try {
          await new Promise((resolve) => setTimeout(resolve, delay));
          serverInfo = await functions.getServerInfo();
          if (serverInfo) {
            break; // Success, exit retry loop
          }
        } catch (retryError: any) {
          // If it's a 401, no point in retrying
          const retryCode =
            retryError?.error?.code ||
            retryError?.status ||
            retryError?.response?.status ||
            retryError?.statusCode ||
            retryError?.code ||
            0;
          if (
            retryCode === 401 ||
            retryError?.message?.includes('401') ||
            retryError?.message?.includes('Unauthorized')
          ) {
            userStorage.unsetUser();
            return next('/login');
          }
          // A 403 means authenticated-but-no-access → dedicated No-Access page.
          if (isNoInstanceAccess(retryCode)) {
            return next('/no-access');
          }
          // Don't retry other client errors (404, etc.) — server IS online
          if (retryCode >= 400 && retryCode < 500) {
            serverInfo = { bootstrapped: true } as any;
            break;
          }
          // For other errors, continue to next retry
        }
      }
    }

    // After retries (if any), check if serverInfo is still not available
    if (!serverInfo) {
      return goOffline({ message: 'Server did not respond' });
    }

    // If we were heading to /server-offline but server is actually online, redirect to home
    if (to.path === '/server-offline' && from.path === '/callback') {
      return next('/');
    }
  } catch (error: any) {
    // Check if it's a 401 Unauthorized error
    const errorCode =
      error?.error?.code ||
      error?.status ||
      error?.response?.status ||
      error?.statusCode ||
      error?.code ||
      0;
    if (
      env.enabledAuthentication &&
      (errorCode === 401 ||
        error?.message?.includes('401') ||
        error?.message?.includes('Unauthorized'))
    ) {
      userStorage.unsetUser();
      return next('/login');
    }
    // With authentication disabled, a 401 here would otherwise bounce to /login →
    // (guard sends /login → /) → /bootstrap → 401 → … . Treat the server as online
    // and fall through to the normal bootstrap/auth checks instead of looping.
    if (
      !env.enabledAuthentication &&
      (errorCode === 401 ||
        error?.message?.includes('401') ||
        error?.message?.includes('Unauthorized'))
    ) {
      serverInfo = { bootstrapped: true } as any;
    }

    // A 403 on /info means authenticated-but-no-access → dedicated No-Access page.
    if (isNoInstanceAccess(errorCode)) {
      return next('/no-access');
    }

    // If the server responded with a 4xx (e.g. 403 from Cedar policy), it IS online.
    // Assume bootstrapped and fall through to auth/bootstrap checks.
    if (errorCode >= 400 && errorCode < 500) {
      serverInfo = { bootstrapped: true } as any;
      if (to.path === '/server-offline') {
        return next('/');
      }
    } else if (from.path === '/callback' && env.enabledAuthentication) {
      // If navigating from /callback and getServerInfo fails, retry with backoff
      // This handles race condition where auth token isn't fully configured yet
      const delays = [100, 300, 500]; // Progressive delays in ms

      for (const delay of delays) {
        try {
          await new Promise((resolve) => setTimeout(resolve, delay));
          serverInfo = await functions.getServerInfo();
          if (serverInfo) {
            break; // Success, exit retry loop
          }
        } catch (retryError: any) {
          // If it's a 401, no point in retrying
          const retryCode =
            retryError?.error?.code ||
            retryError?.status ||
            retryError?.response?.status ||
            retryError?.statusCode ||
            retryError?.code ||
            0;
          if (
            retryCode === 401 ||
            retryError?.message?.includes('401') ||
            retryError?.message?.includes('Unauthorized')
          ) {
            userStorage.unsetUser();
            return next('/login');
          }
          // A 403 means authenticated-but-no-access → dedicated No-Access page.
          if (isNoInstanceAccess(retryCode)) {
            return next('/no-access');
          }
          // Don't retry other client errors (404, etc.) — server IS online
          if (retryCode >= 400 && retryCode < 500) {
            serverInfo = { bootstrapped: true } as any;
            break;
          }
          // For other errors, continue to next retry or fall through
        }
      }

      // If all retries failed and serverInfo is still not set
      if (!serverInfo) {
        return goOffline(error);
      }

      // If we were heading to /server-offline but server is actually online, redirect to home
      if (to.path === '/server-offline') {
        return next('/');
      }
    } else {
      // For other errors (network, timeout, etc), redirect to server-offline
      return goOffline(error);
    }
  }

  if (to.name === '/notfound') {
    return next();
  }

  if (env.enabledAuthentication) {
    // Check if the user is authenticated and project bootstrap is not done
    if (userStorage.isAuthenticated && !serverInfo.bootstrapped && to.path !== '/bootstrap') {
      return next('/bootstrap');
    }

    // Allow access to login and callback paths
    if (to.path === '/login' || to.path === '/callback') {
      return next();
    }

    // Redirect unauthenticated users to login
    if (!userStorage.isAuthenticated && to.path !== '/login') {
      return next('/login');
    }

    // Allow access if authenticated and not redirected
    next();
  } else {
    // For cases where enabledAuthentication is false

    if (!serverInfo.bootstrapped && to.path !== '/bootstrap') {
      return next('/bootstrap');
    }

    if (to.path === '/login' || to.path === '/callback' || to.path === '/logout') {
      return next('/');
    }

    // Allow access to other paths
    next();
  }
});

export default router;
