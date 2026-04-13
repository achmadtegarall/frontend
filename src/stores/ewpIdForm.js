import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getTodayDate, addDaysToDate } from '@/utils/formatters'

export const useEWPIDFormStore = defineStore('ewpIdForm', () => {

  const requestDate = ref(getTodayDate())
  const company = ref('')
  const picName = ref('')
  const email = ref('')
  const phone = ref('')
  const vendor = ref('')

  const category = ref('')
  const otherCategory = ref('')
  const workDetail = ref('')
  const numWorkers = ref(1)
  const floor = ref('')
  const workArea = ref('')
  const location = ref('')
  const startDate = ref(getTodayDate())
  const endDate = ref(addDaysToDate(new Date(), 3))

  const workers = ref([])

  function updateWorkersList(count) {
    const currentCount = workers.value.length

    if (count > currentCount) {

      for (let i = currentCount; i < count; i++) {
        workers.value.push({
          id: i + 1,
          name: '',
          idCard: '',
        })
      }
    } else if (count < currentCount) {

      workers.value = workers.value.slice(0, count)
    }
  }

  function addWorker() {
    numWorkers.value++
    workers.value.push({
      id: workers.value.length + 1,
      name: '',
      idCard: '',
    })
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

  function resetForm() {
    requestDate.value = getTodayDate()
    company.value = ''
    picName.value = ''
    email.value = ''
    phone.value = ''
    vendor.value = ''
    category.value = ''
    otherCategory.value = ''
    workDetail.value = ''
    numWorkers.value = 1
    floor.value = ''
    workArea.value = ''
    location.value = ''
    startDate.value = getTodayDate()
    endDate.value = addDaysToDate(new Date(), 3)
    workers.value = []
  }

  function initializeWorkers() {
    if (workers.value.length === 0) {
      updateWorkersList(numWorkers.value)
    }
  }

  const formData = computed(() => ({
    formType: 'ID',
    requestDate: requestDate.value,
    company: company.value,
    picName: picName.value,
    email: email.value,
    phone: phone.value,
    vendor: vendor.value,
    category: category.value === 'Other' ? otherCategory.value : category.value,
    workDetail: workDetail.value,
    numWorkers: numWorkers.value,
    floor: floor.value,
    workArea: workArea.value,
    location: location.value,
    startDate: startDate.value,
    endDate: endDate.value,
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
      location.value &&
      startDate.value &&
      endDate.value &&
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
    otherCategory,
    workDetail,
    numWorkers,
    floor,
    workArea,
    location,
    startDate,
    endDate,
    workers,

    updateWorkersList,
    addWorker,
    removeWorker,
    updateWorker,
    resetForm,
    initializeWorkers,

    formData,
    isFormValid,
  }
})
