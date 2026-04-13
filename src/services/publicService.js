import api from './api';

export default {
  
  async getSubmissionByUuid(uuid) {
    return api.get(`/public/submissions/${uuid}`);
  }
};
