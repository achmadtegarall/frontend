<template>
  <div class="eas-only-view">
    
    <div class="deprecation-notice">
      <div class="notice-icon"><i class="fas fa-exclamation-triangle"></i></div>
      <h2>Standalone EAS Form is No Longer Available</h2>
      <p>EAS submissions must now be made together with an EWP form via the Unified submission flow. Please use the button below.</p>
      <button class="btn-goto-unified" @click="goToUnified">
        <i class="fas fa-arrow-right"></i>
        Go to Unified Form (EAS + EWP)
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePreferenceStore } from '@/stores/preference'

const router = useRouter()


const goToUnified = () => {
  router.push('/unified')
}
</script>

<style scoped>
.eas-only-view {
  min-height: 100vh;
  padding: 40px 20px;
  background: linear-gradient(rgba(255, 255, 255, 0.986), rgba(255, 255, 255, 0.991)), 
              url('/img/pdg_office.png') no-repeat center center fixed;
  background-size: cover;
  display: flex;
  justify-content: center;
  align-items: center;
}

.deprecation-notice {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.12);
  padding: 48px 40px;
  max-width: 580px;
  width: 100%;
  text-align: center;
  border-top: 5px solid #f59e0b;
}

.notice-icon {
  font-size: 3rem;
  color: #f59e0b;
  margin-bottom: 20px;
}

.deprecation-notice h2 {
  font-size: 1.4rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 16px;
  line-height: 1.4;
}

.deprecation-notice p {
  font-size: 0.95rem;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 32px;
}

.btn-goto-unified {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  background: linear-gradient(135deg, #0056b3 0%, #003d82 100%);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.btn-goto-unified:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 86, 179, 0.3);
}
</style>