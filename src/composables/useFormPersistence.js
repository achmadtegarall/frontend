import { watch, onMounted, nextTick } from 'vue'
import Swal from 'sweetalert2'

export function useFormPersistence(formKey, formData, options = {}) {
  const {
    debounceMs = 500,
    excludeFields = [],
    onRestore = null,
    extraSources = {} 
  } = options

  let debounceTimer = null

  const saveToLocalStorage = () => {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      try {
        const dataToSave = { ...formData }
        
        
        Object.entries(extraSources).forEach(([key, source]) => {
          dataToSave[key] = source.value !== undefined ? source.value : source
        })

        excludeFields.forEach(field => {
          delete dataToSave[field]
        })

        localStorage.setItem(formKey, JSON.stringify(dataToSave))
      } catch (error) {
        console.error('Failed to save form data:', error)
      }
    }, debounceMs)
  }

  const loadFromLocalStorage = () => {
    try {
      const savedData = localStorage.getItem(formKey)
      if (savedData) {
        const parsedData = JSON.parse(savedData)

        
        Object.keys(parsedData).forEach(key => {
          if (Object.hasOwn(formData, key)) {
            formData[key] = parsedData[key]
          }
        })

        
        Object.entries(extraSources).forEach(([key, source]) => {
          if (parsedData[key] !== undefined) {
            if (source.value !== undefined) {
              source.value = parsedData[key]
            } else {
              
              Object.assign(source, parsedData[key])
            }
          }
        })



        if (onRestore) {
          onRestore(parsedData)
        }

        return parsedData
      }
      return null
    } catch (error) {
      console.error('Failed to load form data:', error)
      return null
    }
  }

  const clearLocalStorage = () => {
    try {
      clearTimeout(debounceTimer)
      localStorage.removeItem(formKey)
      isCleared = true
      if (unwatch) {
        unwatch()
        unwatch = null
      }
    } catch (error) {
      console.error('Failed to clear form data:', error)
    }
  }

  const hasSavedData = () => {
    return localStorage.getItem(formKey) !== null
  }

  let isInitialized = false
  let isCleared = false
  let unwatch = null

  
  unwatch = watch([() => formData, ...Object.values(extraSources)], () => {
    if (isInitialized && !isCleared) {
      saveToLocalStorage()
    }
  }, { deep: true })

  
  onMounted(async () => {
    loadFromLocalStorage()
    
    
    await nextTick()
    isInitialized = true
  })

  return {
    saveToLocalStorage,
    loadFromLocalStorage,
    clearLocalStorage,
    hasSavedData
  }
}
