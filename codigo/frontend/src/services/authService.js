import apiClient from '../api/axiosConfig';

export const AuthService = {
  async login(credentials) {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  async getCurrentUser() {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  async logout() {
    await apiClient.post('/auth/logout');
  },
};