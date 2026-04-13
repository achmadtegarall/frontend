import { defineStore } from 'pinia'
import { watch } from 'vue'
import { useEASFormStore } from './easForm'
import { useEWPIDFormStore } from './ewpIdForm'
import { useEWPJCFormStore } from './ewpJcForm'
import { usePreferenceStore } from './preference'

export const useSyncStore = defineStore('sync', () => {
  let unwatchFunctions = []

  function setupSync() {
    const preferenceStore = usePreferenceStore()

    if (!preferenceStore.isEASMode()) {
      return
    }

    const easStore = useEASFormStore()
    const ewpIdStore = useEWPIDFormStore()
    const ewpJcStore = useEWPJCFormStore()

    const ewpStore = preferenceStore.isIDType() ? ewpIdStore : ewpJcStore

    clearSync()

    const syncFields = [
      { eas: 'requestDate', ewp: 'requestDate' },
      { eas: 'company', ewp: 'company' },
      { eas: 'picName', ewp: 'picName' },
      { eas: 'email', ewp: 'email' },
      { eas: 'phone', ewp: 'phone' },
      { eas: 'subjectRequest', ewp: 'subjectRequest' },
    ]

    syncFields.forEach(({ eas, ewp }) => {
      const unwatch = watch(
        () => easStore[eas],
        (newValue) => {
          ewpStore[ewp] = newValue
        },
      )
      unwatchFunctions.push(unwatch)
    })
  }

  function clearSync() {
    unwatchFunctions.forEach((unwatch) => unwatch())
    unwatchFunctions = []
  }

  return {
    setupSync,
    clearSync,
  }
})
