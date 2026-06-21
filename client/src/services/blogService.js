import api from './api';

export const blogService = {
  getPosts: (params) => api.get('/posts', { params }).then((res) => res.data),
  getPost: (identifier) => api.get(`/posts/${identifier}`).then((res) => res.data),
  createPost: (payload) => api.post('/posts', payload).then((res) => res.data),
  updatePost: (id, payload) => api.put(`/posts/${id}`, payload).then((res) => res.data),
  deletePost: (id) => api.delete(`/posts/${id}`).then((res) => res.data),
  getCategories: () => api.get('/categories').then((res) => res.data),
  createCategory: (payload) => api.post('/categories', payload).then((res) => res.data),
  updateCategory: (id, payload) => api.put(`/categories/${id}`, payload).then((res) => res.data),
  deleteCategory: (id) => api.delete(`/categories/${id}`).then((res) => res.data),
  getComments: (postId) => api.get(`/comments/post/${postId}`).then((res) => res.data),
  createComment: (payload) => api.post('/comments', payload).then((res) => res.data),
  updateComment: (id, payload) => api.put(`/comments/${id}`, payload).then((res) => res.data),
  deleteComment: (id) => api.delete(`/comments/${id}`).then((res) => res.data)
};
