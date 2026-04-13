import { ref, computed } from 'vue'
import { getTodayDate, addDaysToDate, formatDate } from '@/utils/formatters'
import { validateDateRange } from '@/utils/validators'

export function useDateHelpers() {
  const startDate = ref(getTodayDate())
  const endDate = ref(addDaysToDate(new Date(), 7))

  const dateRangeValid = computed(() => {
    const result = validateDateRange(startDate.value, endDate.value, 7)
    return result.valid
  })

  const dateRangeDays = computed(() => {
    const result = validateDateRange(startDate.value, endDate.value, 7)
    return result.days
  })

  const setDefaultDates = (startDays = 0, endDays = 7) => {
    startDate.value = addDaysToDate(new Date(), startDays)
    endDate.value = addDaysToDate(new Date(), endDays)
  }

  const resetDates = () => {
    startDate.value = getTodayDate()
    endDate.value = addDaysToDate(new Date(), 7)
  }

  return {
    startDate,
    endDate,
    dateRangeValid,
    dateRangeDays,
    setDefaultDates,
    resetDates,
    getTodayDate,
    addDaysToDate,
    formatDate,
  }
}
