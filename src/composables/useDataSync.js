import { watch } from 'vue'
import { useEASFormStore } from '@/stores/easForm'
import { useEWPIDFormStore } from '@/stores/ewpIdForm'
import { useEWPJCFormStore } from '@/stores/ewpJcForm'
import { usePreferenceStore } from '@/stores/preference'

export function useDataSync() {
  const preferenceStore = usePreferenceStore()
  const easStore = useEASFormStore()

  const syncData = () => {
    if (!preferenceStore.isEASMode()) {
      return
    }

    const ewpStore = preferenceStore.isIDType() ? useEWPIDFormStore() : useEWPJCFormStore()

    const syncFields = ['requestDate', 'company', 'picName', 'email', 'phone', 'subjectRequest']

    syncFields.forEach((field) => {
      watch(
        () => easStore[field],
        (newValue) => {
          ewpStore[field] = newValue
        },
      )
    })
  }

  return {
    syncData,
  }
}
