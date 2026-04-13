import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getTodayDate, addDaysToDate } from '@/utils/formatters'

export const useEASFormStore = defineStore('easForm', () => {

  const requestDate = ref(getTodayDate())
  const company = ref('')
  const picName = ref('')
  const email = ref('')
  const phone = ref('')
  const workingArea = ref('')

  const dataCenter = ref('')
  const startDate = ref(getTodayDate())
  const endDate = ref(addDaysToDate(new Date(), 7))
  const workers = ref('')

  const equipmentList = ref([])
  let equipmentCounter = 0

  function addEquipment() {
    equipmentCounter++
    equipmentList.value.push({
      id: equipmentCounter,
      rowNumber: equipmentList.value.length + 1,
      newExisting: '',
      inOut: '',
      equipmentName: '',
      power: null,
      heat: null,
      weight: null,
      dimension: '',
      phase: '',
      datasheet: null,
      layout: null,
      powerType: '',
      redundant: '',
      rackId: '',
      floor: '',
      installDate: '',
      projectName: '',
      user: '',
      vendor: '',
    })
  }

  function removeEquipment(id) {
    const index = equipmentList.value.findIndex((eq) => eq.id === id)
    if (index > -1 && equipmentList.value.length > 1) {
      equipmentList.value.splice(index, 1)
      updateRowNumbers()
    }
  }

  function updateRowNumbers() {
    equipmentList.value.forEach((eq, index) => {
      eq.rowNumber = index + 1
    })
  }

  function addMultipleEquipment(count = 5) {
    for (let i = 0; i < count; i++) {
      addEquipment()
    }
  }

  function updateEquipment(id, field, value) {
    const equipment = equipmentList.value.find((eq) => eq.id === id)
    if (equipment) {
      equipment[field] = value
    }
  }

  function resetForm() {
    requestDate.value = getTodayDate()
    company.value = ''
    picName.value = ''
    email.value = ''
    phone.value = ''
    workingArea.value = ''
    dataCenter.value = ''
    startDate.value = getTodayDate()
    endDate.value = addDaysToDate(new Date(), 7)
    workers.value = ''
    equipmentList.value = []
    equipmentCounter = 0
  }

  function initializeEquipment() {
    if (equipmentList.value.length === 0) {
      addEquipment()
    }
  }

  const formData = computed(() => ({
    requestDate: requestDate.value,
    company: company.value,
    picName: picName.value,
    email: email.value,
    phone: phone.value,
    workingArea: workingArea.value,
    dataCenter: dataCenter.value,
    startDate: startDate.value,
    endDate: endDate.value,
    workers: workers.value,
    equipment: equipmentList.value,
  }))

  const isFormValid = computed(() => {
    return !!(
      requestDate.value &&
      company.value &&
      picName.value &&
      email.value &&
      phone.value &&
      workingArea.value &&
      dataCenter.value &&
      startDate.value &&
      endDate.value &&
      equipmentList.value.length > 0
    )
  })

  return {

    requestDate,
    company,
    picName,
    email,
    phone,
    workingArea,
    dataCenter,
    startDate,
    endDate,
    workers,
    equipmentList,

    addEquipment,
    removeEquipment,
    addMultipleEquipment,
    updateEquipment,
    resetForm,
    initializeEquipment,

    formData,
    isFormValid,
  }
})
