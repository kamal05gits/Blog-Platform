import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((res) => res.data),
  login: (payload) => api.post('/auth/login', payload).then((res) => res.data),
  profile: () => api.get('/auth/profile').then((res) => res.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((res) => res.data),
  changePassword: (payload) => api.put('/auth/change-password', payload).then((res) => res.data)
};
