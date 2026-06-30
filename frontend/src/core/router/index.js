import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/features/auth/stores/auth.js';

import AuthLayout from '@/shared/layouts/AuthLayout.vue';
import DashboardLayout from '@/shared/layouts/DashboardLayout.vue';

import Login from '@/features/auth/pages/Login.vue';
import Register from '@/features/auth/pages/Register.vue';
import Dashboard from '@/features/dashboard/pages/Dashboard.vue';
import Profile from '@/features/dashboard/pages/Profile.vue';
import Users from '@/features/users/pages/Users.vue';
import Articles from '@/features/articles/pages/Articles.vue';
import AuditLogs from '@/features/audit/pages/AuditLogs.vue';
import Forbidden from '@/pages/errors/Forbidden.vue';
import NotFound from '@/pages/errors/NotFound.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: () => {
        const authStore = useAuthStore();
        return authStore.isAuthenticated ? '/dashboard' : '/login';
      }
    },

    {
      path: '/',
      component: AuthLayout,
      children: [
        {
          path: 'login',
          name: 'Login',
          component: Login,
          meta: { title: 'Sign In', guestOnly: true }
        },
        {
          path: 'register',
          name: 'Register',
          component: Register,
          meta: { title: 'Create Account', guestOnly: true }
        }
      ]
    },

    {
      path: '/',
      component: DashboardLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: Dashboard,
          meta: { title: 'Dashboard' }
        },
        {
          path: 'profile',
          name: 'Profile',
          component: Profile,
          meta: { title: 'My Profile' }
        },
        {
          path: 'admin/users',
          name: 'ManageUsers',
          component: Users,
          meta: { title: 'Manage Users', requiresAdmin: true }
        },
        {
          path: 'admin/articles',
          name: 'ManageArticles',
          component: Articles,
          meta: { title: 'Manage Articles', requiresJournalistOrAdmin: true }
        },
        {
          path: 'admin/audit-logs',
          name: 'AuditLogs',
          component: AuditLogs,
          meta: { title: 'Audit Logs', requiresAdmin: true }
        },
        {
          path: '403',
          name: 'Forbidden',
          component: Forbidden,
          meta: { title: 'Access Denied' }
        }
      ]
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: NotFound,
      meta: { title: 'Page Not Found' }
    }
  ],
});

router.beforeEach((to) => {
  const authStore = useAuthStore();

  const title = to.meta?.title ? `${to.meta.title} - MultiBase` : 'MultiBase';
  document.title = title;

  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin);
  const requiresJournalistOrAdmin = to.matched.some(record => record.meta.requiresJournalistOrAdmin);
  const guestOnly = to.matched.some(record => record.meta.guestOnly);

  if (requiresAuth && !authStore.isAuthenticated) {
    return { name: 'Login' };
  }

  if (requiresAuth && requiresAdmin && !authStore.isAdmin) {
    return { name: 'Forbidden' };
  }

  if (requiresAuth && requiresJournalistOrAdmin) {
    const isJournalist = authStore.user?.role === 'journalist';
    if (!authStore.isAdmin && !isJournalist) {
      return { name: 'Forbidden' };
    }
  }

  if (guestOnly && authStore.isAuthenticated) {
    return { name: 'Dashboard' };
  }
});

export default router;
