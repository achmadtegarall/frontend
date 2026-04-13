import { createRouter, createWebHistory } from 'vue-router'
import authService from '@/services/authService'
import { STORAGE_KEYS } from '@/utils/constants'

const routes = [
  {
    path: '/type-form',
    alias: ['/type-form-whatsapp', '/type-form-email'],
    name: 'SelectForm',
    component: () => import('@/views/HomePage.vue'),
    meta: { title: 'Select Form Type', requiresAuth: true },
  },
  {
    path: '/:formMode(EAS|EWP)/location',
    name: 'LocationSelection',
    component: () => import('@/views/HomePage.vue'),
    meta: { title: 'Select Location', requiresAuth: true }
  },
  {
    path: '/:formMode(EAS|EWP)/:ewpType/form/:id?/:action?',
    name: 'FormFilling',
    component: () => import('@/views/HomePage.vue'),
    meta: { title: 'Fill Form', requiresAuth: true }
  },
  {
    path: '/',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { title: 'Login Page', guest: true }
  },
  {
    path: '/eas-only',
    name: 'EASOnly',
    component: () => import('@/views/EASOnlyView.vue'),
    meta: { title: 'EAS Form (Deprecated)', requiresAuth: true },
  },
  {
    path: '/ewp-only',
    name: 'EWPOnly',
    component: () => import('@/views/EWPOnlyView.vue'),
    meta: { title: 'EWP Form Only', requiresAuth: true },
  },
  {
    path: '/unified',
    name: 'Unified',
    component: () => import('@/views/UnifiedView.vue'),
    meta: { title: 'Unified Form (EAS + EWP)', requiresAuth: true },
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/AdminDashboard.vue'),
        meta: { title: 'Admin Dashboard' }
      },
      {
        path: 'submissions',
        name: 'SubmissionList',
        component: () => import('@/views/admin/SubmissionList.vue'),
        meta: { title: 'Manage Submissions' }
      },
      {
        path: 'submissions/:type/:id',
        name: 'SubmissionDetail',
        component: () => import('@/views/admin/SubmissionDetail.vue'),
        meta: { title: 'Submission Detail' }
      },
      {
        path: 'users',
        name: 'UserManagement',
        component: () => import('@/views/admin/UserManagement.vue'),
        meta: { title: 'User Management' }
      },
      {
        path: 'activities',
        name: 'ActivityLog',
        component: () => import('@/views/admin/ActivityLog.vue'),
        meta: { title: 'Activity Logs' }
      },
      {
        path: 'profile',
        name: 'AdminProfile',
        component: () => import('@/views/admin/AdminProfile.vue'),
        meta: { title: 'Profile Settings' }
      }
    ]
  },
  {
    path: '/visitor',
    component: () => import('@/layouts/VisitorLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/visitor/submissions'
      },
      {
        path: 'dashboard',
        redirect: '/visitor/submissions'
      },
      {
        path: 'submissions',
        name: 'VisitorSubmissions',
        component: () => import('@/views/visitor/VisitorSubmissions.vue'),
        meta: { title: 'My Submissions' }
      },
      {
        path: 'profile',
        name: 'VisitorProfile',
        component: () => import('@/views/visitor/VisitorProfile.vue'),
        meta: { title: 'Profile' }
      }
    ]
  },
  {
    path: '/view/:type/:id',
    name: 'PublicSubmissionView',
    component: () => import('@/views/PublicSubmissionView.vue'),
    meta: { title: 'Submission Detail', requiresAuth: false }
  },
  {
    path: '/unauthorized',
    name: 'Unauthorized',
    component: () => import('@/views/UnauthorizedView.vue'),
    meta: { title: 'Access Denied', requiresAuth: true }
  },
  {
    path: '/:uuid',
    name: 'PublicTracking',
    component: () => import('@/views/PublicTrackingView.vue'),
    meta: { title: 'Track Submission', requiresAuth: false }
  },
  {
    path: '/login',
    redirect: '/'
  },
  {
    path: '/:catchAll(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '404 - Not Found', requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  },
})

router.beforeEach((to) => {
  
  authService.checkSessionPersistence()

  let pageTitle = to.meta.title || 'Digital Form'
  
  
  if (to.name === 'FormFilling' && to.params.ewpType) {
    pageTitle = `${pageTitle} (${to.params.ewpType})`
  }
  
  document.title = `${pageTitle} | EWP - EAS PDG`

  const isAuthenticated = !!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)

  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!isAuthenticated) {
      return '/'
    }
    const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
    const user = userStr ? JSON.parse(userStr) : null
    const role = user?.role

    if (role === 'visitor' && to.path.startsWith('/admin')) {
      return '/unauthorized'
    }
    if (role === 'visitor' && to.path === '/eas-only') {
      return '/unified'
    }
    if (to.path.startsWith('/admin/reports') && !['superadmin', 'agent'].includes(role)) {
      return '/unauthorized'
    }
    return true
  }

  if (to.matched.some(record => record.meta.guest)) {
    if (isAuthenticated) {
      const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
      const user = userStr ? JSON.parse(userStr) : null
      return user?.role === 'visitor' ? '/type-form' : '/admin'
    }
    return true
  }

  return true
})

export default router
