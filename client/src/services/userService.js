import api from './api';

export const userService = {
  getUser: (id) => api.get(`/users/${id}`).then((res) => res.data),
  getAuthor: (username) => api.get(`/users/authors/${username}`).then((res) => res.data)
};
