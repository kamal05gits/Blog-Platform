import api from './api';

export const adminService = {
  getStats: () => api.get('/admin/stats').then((res) => res.data),
  getUsers: (params) => api.get('/users', { params }).then((res) => res.data),
  updateUser: (id, payload) => api.put(`/users/${id}`, payload).then((res) => res.data),
  getComments: () => api.get('/comments').then((res) => res.data)
};
