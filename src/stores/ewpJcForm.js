import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getTodayDate, getDefaultTime } from '@/utils/formatters'
import { DAYS_OF_WEEK } from '@/utils/constants'

export const useEWPJCFormStore = defineStore('ewpJcForm', () => {

  const requestDate = ref(getTodayDate())
  const company = ref('')
  const picName = ref('')
  const email = ref('')
  const phone = ref('')
  const vendor = ref('')

  const category = ref('')
  const workDetail = ref('')
  const numWorkers = ref(1)
  const floor = ref('')
  const workArea = ref('')
  const location = ref('JC1 Cibitung')

  const schedule = ref([])

  const workers = ref([])

  function initializeSchedule() {
    const today = new Date()
    schedule.value = DAYS_OF_WEEK.map((day, index) => {
      const date = new Date(today)
      date.setDate(today.getDate() + index)

      return {
        day: day.label,
        date: date.toISOString().split('T')[0],
        startTime: getDefaultTime('start'),
        endTime: getDefaultTime('end'),
      }
    })
  }

  function updateSchedule(dayIndex, field, value) {
    if (schedule.value[dayIndex]) {
      schedule.value[dayIndex][field] = value
    }
  }

  function addWorker() {
    workers.value.push({
      id: workers.value.length + 1,
      name: '',
      idCard: '',
      phone: '',
    })
    numWorkers.value = workers.value.length
  }

  function removeWorker(id) {
    if (workers.value.length > 1) {
      const index = workers.value.findIndex((w) => w.id === id)
      if (index > -1) {
        workers.value.splice(index, 1)
        numWorkers.value = workers.value.length
      }
    }
  }

  function updateWorker(id, field, value) {
    const worker = workers.value.find((w) => w.id === id)
    if (worker) {
      worker[field] = value
    }
  }

  function updateWorkersList(count) {
    const currentCount = workers.value.length

    if (count > currentCount) {
      for (let i = currentCount; i < count; i++) {
        workers.value.push({
          id: i + 1,
          name: '',
          idCard: '',
          phone: '',
        })
      }
    } else if (count < currentCount) {
      workers.value = workers.value.slice(0, count)
    }
  }

  function resetForm() {
    requestDate.value = getTodayDate()
    company.value = ''
    picName.value = ''
    email.value = ''
    phone.value = ''
    vendor.value = ''
    category.value = ''
    workDetail.value = ''
    numWorkers.value = 1
    floor.value = ''
    workArea.value = ''
    location.value = 'JC1 Cibitung'
    schedule.value = []
    workers.value = []
  }

  function initializeWorkers() {
    if (workers.value.length === 0) {
      addWorker()
    }
  }

  const formData = computed(() => ({
    formType: 'JC',
    requestDate: requestDate.value,
    company: company.value,
    picName: picName.value,
    email: email.value,
    phone: phone.value,
    vendor: vendor.value,
    category: category.value,
    workDetail: workDetail.value,
    numWorkers: numWorkers.value,
    floor: floor.value,
    workArea: workArea.value,
    location: location.value,
    schedule: schedule.value,
    workers: workers.value,
  }))

  const isFormValid = computed(() => {
    return !!(
      requestDate.value &&
      company.value &&
      picName.value &&
      email.value &&
      phone.value &&
      vendor.value &&
      category.value &&
      workDetail.value &&
      floor.value &&
      workArea.value &&
      workers.value.length > 0
    )
  })

  return {

    requestDate,
    company,
    picName,
    email,
    phone,
    vendor,
    category,
    workDetail,
    numWorkers,
    floor,
    workArea,
    location,
    schedule,
    workers,

    initializeSchedule,
    updateSchedule,
    addWorker,
    removeWorker,
    updateWorker,
    updateWorkersList,
    resetForm,
    initializeWorkers,

    formData,
    isFormValid,
  }
})
