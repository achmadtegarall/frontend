import { ref } from 'vue'

export function useDynamicRows() {
  const rows = ref([])
  let counter = 0

  const addRow = (template = {}) => {
    counter++
    rows.value.push({
      id: counter,
      ...template,
    })
  }

  const removeRow = (id) => {
    if (rows.value.length > 1) {
      const index = rows.value.findIndex((row) => row.id === id)
      if (index > -1) {
        rows.value.splice(index, 1)
      }
    }
  }

  const updateRow = (id, field, value) => {
    const row = rows.value.find((r) => r.id === id)
    if (row) {
      row[field] = value
    }
  }

  const initialize = (count, template = {}) => {
    rows.value = []
    counter = 0
    for (let i = 0; i < count; i++) {
      addRow(template)
    }
  }

  const clear = () => {
    rows.value = []
    counter = 0
  }

  return {
    rows,
    addRow,
    removeRow,
    updateRow,
    initialize,
    clear,
  }
}
