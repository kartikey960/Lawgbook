import api from './api';

export const authService = {
  async login(emailOrMobile: string, password: string) {
    const response = await api.post('/auth/login', { emailOrMobile, password });
    return response.data;
  },

  async register(email: string, password: string, name: string, mobile?: string) {
    const response = await api.post('/auth/register', { email, password, name, mobile });
    return response.data;
  },

  async googleLogin(accessToken?: string, idToken?: string) {
    const response = await api.post('/auth/google', { accessToken, idToken });
    return response.data;
  },

  async getProfile() {
    const response = await api.get('/auth/profile');
    return response.data;
  }
};