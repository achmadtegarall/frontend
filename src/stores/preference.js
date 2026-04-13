import { defineStore } from 'pinia'
import { ref } from 'vue'
import { STORAGE_KEYS } from '@/utils/constants'

export const usePreferenceStore = defineStore('preference', () => {

  const selectedMode = ref('')
  const selectedIdType = ref('')
  const isModalVisible = ref(true)
  const currentStep = ref(1)
  const lang = ref('en')
  const channel = ref(localStorage.getItem(STORAGE_KEYS.CHANNEL_REQUEST) || '')

  function setLang(newLang) {
    
  }

  function setMode(mode) {
    selectedMode.value = mode
    currentStep.value = 2
  }

  function setIdType(type) {
    selectedIdType.value = type
    isModalVisible.value = false
  }

  function setChannel(ch) {
    channel.value = ch
    if (ch) {
      localStorage.setItem(STORAGE_KEYS.CHANNEL_REQUEST, ch)
    } else {
      localStorage.removeItem(STORAGE_KEYS.CHANNEL_REQUEST)
    }
  }

  function clearChannel() {
    channel.value = ''
    localStorage.removeItem(STORAGE_KEYS.CHANNEL_REQUEST)
  }

  function reset() {
    selectedMode.value = ''
    selectedIdType.value = ''
    isModalVisible.value = true
    currentStep.value = 1
  }

  function showModal() {
    isModalVisible.value = true
    currentStep.value = 1
  }

  function hideModal() {
    isModalVisible.value = false
  }

  const isEASMode = () => selectedMode.value === 'EAS'
  const isEWPOnly = () => selectedMode.value === 'EWP'
  const isIDType = () => selectedIdType.value === 'ID'
  const isJCType = () => selectedIdType.value === 'JC'

  return {

    selectedMode,
    selectedIdType,
    isModalVisible,
    currentStep,
    lang,
    channel,

    setMode,
    setIdType,
    setLang,
    setChannel,
    clearChannel,
    reset,
    showModal,
    hideModal,

    isEASMode,
    isEWPOnly,
    isIDType,
    isJCType,
  }
})
