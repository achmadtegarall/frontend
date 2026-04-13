<template>
  <div class="modal-overlay" v-if="visible">
    <div class="modal-content">
      <h2>Select Form Type</h2>

      <div class="modal-options">
        <button
          :class="{ selected: mode === 'EWP' }"
          @click="selectMode('EWP')">
          EWP Only
        </button>

        <button
          :class="{ selected: mode === 'EAS' }"
          @click="selectMode('EAS')">
          EAS (Integrated)
        </button>
      </div>

      <div v-if="mode" class="step-2">
        <button @click="selectId('ID')">ID</button>
        <button @click="selectId('JC')">JC</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useFormStore } from '@/stores/formStore'

const emit = defineEmits(['done'])
const store = useFormStore()

const visible = true
const mode = computed(() => store.mode)

function selectMode(m) {
  store.setMode(m)
}

function selectId(type) {
  store.setIdType(type)
  emit('done')
}
</script>
