import api from './api'

export const easService = {
  submit: async (formData) => {
    return await api.post('/eas/submit', formData)
  },

  saveDraft: async (formData) => {
    return await api.post('/eas/draft', formData)
  },

  getById: async (id) => {
    return await api.get(`/eas/${id}`)
  },

  getFormToken: async () => {
    return await api.get('/eas/form-token')
  },

  getAll: async (params = {}) => {
    return await api.get('/eas', { params })
  },

  update: async (id, formData) => {
    return await api.put(`/eas/${id}`, formData)
  },

  delete: async (id) => {
    return await api.delete(`/eas/${id}`)
  },
}
