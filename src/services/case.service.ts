import api from './api';

export const normalizeDate = (date: any) => {
  if (date === null || date === undefined || date === '') return null;
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    return d.toISOString();
  } catch (e) {
    return null;
  }
};

export const caseService = {
  async getCases() {
    const response = await api.get('/cases');
    // Backend returns paginated: { cases, total, page, limit, totalPages }
    return response.data.cases ?? response.data;
  },

  async getTodaysCases() {
    const response = await api.get('/cases/today');
    return response.data;
  },

  async getUpcomingCases() {
    const response = await api.get('/cases/upcoming');
    return response.data;
  },

  async getCaseById(id: string) {
    const response = await api.get(`/cases/${id}`);
    return response.data;
  },

  async createCase(caseData: any) {
    const payload = { ...caseData };
    if (payload.hasOwnProperty('nextHearingDate')) {
      payload.nextHearingDate = normalizeDate(payload.nextHearingDate);
    }

    const response = await api.post('/cases', payload);
    return response.data;
  },

  async updateCase(id: string, caseData: any) {
    const payload = { ...caseData };
    if (payload.hasOwnProperty('nextHearingDate')) {
      payload.nextHearingDate = normalizeDate(payload.nextHearingDate);
    }

    const response = await api.put(`/cases/${id}`, payload);
    return response.data;
  },

  async deleteCase(id: string) {
    const response = await api.delete(`/cases/${id}`);
    return response.data;
  }
};