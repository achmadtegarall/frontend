import api from './api'

export const fileService = {
  upload: async (file, type = 'general') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)

    return await api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  uploadMultiple: async (files, type = 'general') => {
    const formData = new FormData()
    files.forEach((file) => {
      formData.append('files', file)
    })
    formData.append('type', type)

    return await api.post('/files/upload-multiple', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  delete: async (fileId) => {
    return await api.delete(`/files/${fileId}`)
  },

  getFileInfo: async (fileId) => {
    return await api.get(`/files/${fileId}`)
  },
}
