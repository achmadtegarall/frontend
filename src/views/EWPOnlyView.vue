<template>
  <div class="ewp-only-view">
    <EWPForm v-if="preferenceStore.isIDType()" ewpType="ID" />
    <EWPForm v-else-if="preferenceStore.isJCType()" ewpType="JC" />
  </div>
</template>

<script setup>
import EWPForm from '@/components/EWPForm.vue'
import { usePreferenceStore } from '@/stores/preference'
import { useEWPIDFormStore } from '@/stores/ewpIdForm'
import { useEWPJCFormStore } from '@/stores/ewpJcForm'
import { onMounted } from 'vue'

const preferenceStore = usePreferenceStore()

onMounted(() => {
  if (preferenceStore.isIDType()) {
    const ewpIdStore = useEWPIDFormStore()
    ewpIdStore.initializeWorkers()
  } else if (preferenceStore.isJCType()) {
    const ewpJcStore = useEWPJCFormStore()
    ewpJcStore.initializeSchedule()
    ewpJcStore.initializeWorkers()
  }
})
</script>

<style scoped>
.ewp-only-view {
  min-height: 100vh;
  padding: 40px 20px;
  background: linear-gradient(rgba(255, 255, 255, 0.984), rgb(255, 255, 255)), 
              url('/img/pdg_office.png') no-repeat center center fixed;
  background-size: cover;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow-y: auto;
}
</style>