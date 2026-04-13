import api from './api'

export const unifiedService = {

  submit: async (formData) => {
    return await api.post('/unified/submit', formData)
  },

  getFormToken: async () => {
    return await api.get('/unified/form-token')
  },

  getById: async (id) => {
    return await api.get(`/unified/${id}`)
  },

  getAll: async (params = {}) => {
    return await api.get('/unified', { params })
  },

  update: async (id, formData) => {
    return await api.put(`/unified/${id}`, formData)
  },

  delete: async (id) => {
    return await api.delete(`/unified/${id}`)
  },
}
