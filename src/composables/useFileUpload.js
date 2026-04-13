import { ref } from 'vue'
import { fileService } from '@/services/fileService'

export function useFileUpload() {
  const uploading = ref(false)
  const uploadProgress = ref(0)
  const uploadError = ref(null)

  const uploadFile = async (file, type = 'general') => {
    uploading.value = true
    uploadError.value = null
    uploadProgress.value = 0

    try {
      const result = await fileService.upload(file, type)
      uploadProgress.value = 100
      return result
    } catch (error) {
      uploadError.value = error.message || 'Upload failed'
      throw error
    } finally {
      uploading.value = false
    }
  }

  const uploadMultipleFiles = async (files, type = 'general') => {
    uploading.value = true
    uploadError.value = null
    uploadProgress.value = 0

    try {
      const result = await fileService.uploadMultiple(files, type)
      uploadProgress.value = 100
      return result
    } catch (error) {
      uploadError.value = error.message || 'Upload failed'
      throw error
    } finally {
      uploading.value = false
    }
  }

  const handleFileChange = (event, callback) => {
    const file = event.target.files[0]
    if (file) {
      if (callback) {
        callback(file)
      }
      return file
    }
    return null
  }

  const resetUpload = () => {
    uploading.value = false
    uploadProgress.value = 0
    uploadError.value = null
  }

  return {
    uploading,
    uploadProgress,
    uploadError,
    uploadFile,
    uploadMultipleFiles,
    handleFileChange,
    resetUpload,
  }
}
