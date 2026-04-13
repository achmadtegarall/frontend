import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useFormStore = defineStore('form', () => {
  const mode = ref('')
  const idType = ref('')
  const easFormData = ref(null)
  const ewpFormData = ref(null)

  function setMode(m) {
    mode.value = m
  }

  function setIdType(type) {
    idType.value = type
  }

  function setEASFormData(data) {
    easFormData.value = data
  }

  function setEWPFormData(data) {
    ewpFormData.value = data
  }

  function reset() {
    mode.value = ''
    idType.value = ''
    easFormData.value = null
    ewpFormData.value = null
  }

  return {
    mode,
    idType,
    easFormData,
    ewpFormData,
    setMode,
    setIdType,
    setEASFormData,
    setEWPFormData,
    reset
  }
})
