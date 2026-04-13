import api from './api';

export default {
  async getStats(period = 'all') {
    return api.get('/backoffice/dashboard/stats', { params: { period } });
  },

  async getActivities(limit = 10) {
    return api.get('/backoffice/dashboard/activities', { params: { limit } });
  },

  async getUserActivities() {
    return api.get('/backoffice/activities');
  },

  async getAllSubmissions(params = {}) {
    return api.get('/backoffice/submissions', { params });
  },

  async exportSubmissions(params = {}) {
    return api.get('/backoffice/submissions/export', { params, responseType: 'blob' });
  },

  async getCounts() {
    return api.get('/backoffice/submissions/counts');
  },

  async getEASDetail(id) {
    return api.get(`/backoffice/submissions/EAS/${id}`);
  },

  async getEWPDetail(id) {
    return api.get(`/backoffice/submissions/EWP/${id}`);
  },

  async updateEASStatus(id, status, reason) {
    const endpoint = status === 'approved' ? 'approve' : 'reject';
    const payload = status === 'rejected' ? { reason: reason || 'Rejected by administrator' } : {};
    return api.put(`/backoffice/submissions/EAS/${id}/${endpoint}`, payload);
  },

  async updateEWPStatus(id, status, reason) {
    const endpoint = status === 'approved' ? 'approve' : 'reject';
    const payload = status === 'rejected' ? { reason: reason || 'Rejected by administrator' } : {};
    return api.put(`/backoffice/submissions/EWP/${id}/${endpoint}`, payload);
  },

  async deleteSubmission(type, id) {
    return api.delete(`/backoffice/submissions/${type.toUpperCase()}/${id}`);
  },

  async updateSubmission(type, id, data) {
    return api.put(`/backoffice/submissions/${type.toUpperCase()}/${id}`, data);
  },

  async getUnifiedDetail(uuid) {
    return api.get(`/backoffice/submissions/uuid/${uuid}`);
  },

  async approveUnified(uuid) {
    return api.put(`/backoffice/submissions/EAS/${uuid}/approve`);
  },

  async rejectUnified(uuid, reason) {
    return api.put(`/backoffice/submissions/EAS/${uuid}/reject`, { reason });
  },

  async updateUnified(uuid, data) {
    return api.put(`/backoffice/submissions/EAS/${uuid}`, data);
  },

  async markRead(type, id) {
    return api.put(`/backoffice/submissions/${type.toUpperCase()}/${id}/read`);
  },

  async markAllRead() {
    return api.put('/backoffice/submissions/mark-all-read');
  },

  async deleteNotification(type, id) {
    return api.put(`/backoffice/submissions/${type.toUpperCase()}/${id}/notif-delete`);
  },
  
  async getTrendData(year) {
    const res = await api.get('/backoffice/reports/monthly-trends', { params: { year } });
    return res.data || res;
  }
};
