import api from './api'

export const ewpService = {
  submit: async (formData) => {
    return await api.post('/ewp/submit', formData)
  },

  saveDraft: async (formData) => {
    return await api.post('/ewp/draft', formData)
  },

  getById: async (id) => {
    return await api.get(`/ewp/${id}`)
  },

  getFormToken: async () => {
    return await api.get('/ewp/form-token')
  },

  getAll: async (params = {}) => {
    return await api.get('/ewp', { params })
  },

  update: async (id, formData) => {
    return await api.put(`/ewp/${id}`, formData)
  },

  delete: async (id) => {
    return await api.delete(`/ewp/${id}`)
  },
}
