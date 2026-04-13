<template>
  <div class="unified-view">

    <EASForm 
      mode="EAS" 
      @eas-submitted="onEASSubmitted"
    />

    <div v-if="easSubmitted" class="ewp-section-indicator">
      <div class="ewp-ready-banner">
        <i class="fas fa-check-circle"></i>
        <span>EAS submitted! Now complete the EWP form below.</span>
      </div>
    </div>

    <EWPForm 
      v-if="preferenceStore.isIDType()" 
      ewp-type="ID" 
      mode="EAS"
      :group-ref="easGroupRef"
    />
    <EWPForm 
      v-else-if="preferenceStore.isJCType()" 
      ewp-type="JC" 
      mode="EAS"
      :group-ref="easGroupRef"
    />
  </div>
</template>

<script setup>
import EASForm from '@/components/EASForm.vue'
import EWPForm from '@/components/EWPForm.vue'
import { usePreferenceStore } from '@/stores/preference'
import { useEASFormStore } from '@/stores/easForm'
import { useEWPIDFormStore } from '@/stores/ewpIdForm'
import { useEWPJCFormStore } from '@/stores/ewpJcForm'
import { useSyncStore } from '@/stores/sync'
import { onMounted, ref } from 'vue'

const preferenceStore = usePreferenceStore()
const syncStore = useSyncStore()

const easSubmitted = ref(false)
const easGroupRef = ref('')

const onEASSubmitted = ({ groupRef, easData }) => {
  easGroupRef.value = groupRef
  easSubmitted.value = true
  
  setTimeout(() => {
    window.scrollBy({ top: 300, behavior: 'smooth' })
  }, 400)
}

onMounted(() => {

  const easStore = useEASFormStore()
  easStore.initializeEquipment()

  if (preferenceStore.isIDType()) {
    const ewpIdStore = useEWPIDFormStore()
    ewpIdStore.initializeWorkers()
  } else if (preferenceStore.isJCType()) {
    const ewpJcStore = useEWPJCFormStore()
    ewpJcStore.initializeSchedule()
    ewpJcStore.initializeWorkers()
  }

  syncStore.setupSync()
})
</script>

<style scoped>
.unified-view {
  min-height: 100vh;
  padding: 40px 20px;
  background: linear-gradient(rgba(255, 255, 255, 0.986), rgba(255, 255, 255, 0.993)), 
              url('/img/pdg_office.png') no-repeat center center fixed;
  background-size: cover;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  overflow-y: auto;
}

.ewp-section-indicator {
  width: 100%;
  max-width: 1300px;
}

.ewp-ready-banner {
  background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
  color: white;
  padding: 16px 24px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
  font-size: 1rem;
  box-shadow: 0 4px 16px rgba(22, 163, 74, 0.3);
  animation: slideIn 0.4s ease-out;
}

.ewp-ready-banner i {
  font-size: 1.4rem;
}

@keyframes slideIn {
  from { opacity: 0; transform: translateY(-12px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>