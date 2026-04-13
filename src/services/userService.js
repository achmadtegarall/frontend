import api from './api';

const userService = {
  async getAll() {
    return api.get('/backoffice/users');
  },

  async create(userData) {
    return api.post('/backoffice/users', userData);
  },

  async update(id, userData) {
    return api.put(`/backoffice/users/${id}`, userData);
  },

  async delete(id) {
    return api.delete(`/backoffice/users/${id}`);
  }
};

export default userService;
