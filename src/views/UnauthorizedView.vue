<template>
  <div class="unauthorized-page">
    <div class="background-overlay"></div>
    <div class="content-card">
      <div class="icon-wrapper">
        <i class="fas fa-shield-alt"></i>
        <div class="pulse-ring"></div>
      </div>
      
      <h1 class="error-code">403</h1>
      <h2 class="error-title">{{ t.title }}</h2>
      <p class="error-message">{{ t.message }}</p>
    </div>
    
    <div class="footer">
      &copy; 2026 Princeton Digital Group.
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePreferenceStore } from '@/stores/preference'
import authService from '@/services/authService'

const router = useRouter()
const preferenceStore = usePreferenceStore()

const t = computed(() => {
  return {
    title: 'Access Denied',
    message: 'Sorry, you do not have permission to access this page. This page is restricted to Administrators.',
    btnHome: 'Back to Home',
    btnLogout: 'Logout'
  }
})

const goHome = () => {
  router.push('/type-form')
}

const logout = () => {
  authService.logout()
  router.push('/')
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

.unauthorized-page {
  height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  background: #0f172a;
  position: relative;
  overflow: hidden;
}

.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at center, rgba(30, 64, 175, 0.15) 0%, transparent 70%);
  z-index: 1;
}

.content-card {
  position: relative;
  z-index: 2;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 3rem 2rem;
  border-radius: 24px;
  text-align: center;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  animation: slideUp 0.6s ease-out;
}

.icon-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-wrapper i {
  font-size: 3rem;
  color: #ef4444;
  z-index: 2;
}

.pulse-ring {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.2);
  animation: pulse 2s infinite;
}

.error-code {
  font-size: 3rem;
  font-weight: 600;
  color: #ffffff;
  margin: 0;
  line-height: 1;
  letter-spacing: -2px;
  opacity: 0.9;
}

.error-title {
  font-size: 1.35rem;
  font-weight: 600;
  color: #ffffff;
  margin: 0.5rem 0 1rem;
}

.error-message {
  color: #94a3b8;
  font-size: 0.85rem;
  line-height: 1.6;
  margin-bottom: 0;
}

.actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn-home {
  padding: 0.75rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-home:hover {
  background: #2563eb;
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.4);
}

.btn-logout {
  padding: 0.75rem 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-logout:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}

.footer {
  position: absolute;
  bottom: 2rem;
  color: #ffffff;
  font-size: 0.85rem;
  z-index: 2;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0% { transform: scale(0.95); opacity: 0.5; }
  50% { transform: scale(1.2); opacity: 0.1; }
  100% { transform: scale(0.95); opacity: 0.5; }
}

@media (max-width: 480px) {
  .actions {
    flex-direction: column;
  }
}
</style>
