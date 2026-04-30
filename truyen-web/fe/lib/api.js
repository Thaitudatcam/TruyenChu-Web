import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('token');
      Cookies.remove('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== AUTH ====================
export const register = (name, email, password) => 
  api.post('/register', { name, email, password });

export const login = (email, password) => 
  api.post('/login', { email, password });

export const getMe = () => api.get('/me');

// ==================== STORIES ====================
export const getStories = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.keyword) queryParams.append('keyword', params.keyword);
  if (params.categories && params.categories.length) {
    queryParams.append('categories', params.categories.join(','));
  }
  if (params.status) queryParams.append('status', params.status);
  if (params.sortBy) queryParams.append('sortBy', params.sortBy);
  
  const response = await api.get(`/stories?${queryParams.toString()}`);
  return response;
};
export const getStory = (id) => api.get(`/stories/${id}`);
export const getStoryBySlug = (slug) => api.get(`/stories/slug/${slug}`);

// ==================== ADMIN - STORIES ====================
export const createStory = (data) => api.post('/stories', data);
export const updateStory = (id, data) => api.put(`/stories/${id}`, data);
export const deleteStory = (id) => api.delete(`/stories/${id}`);

// ==================== CHAPTERS ====================
export const getChapter = (id) => api.get(`/chapters/${id}`);
export const getChapters = (storySlug) => api.get(`/chapters?storyId=${storySlug}`);
export const createChapter = (data) => api.post('/chapters', data);
export const updateChapter = (id, data) => api.put(`/chapters/${id}`, data);
export const deleteChapter = (id) => api.delete(`/chapters/${id}`);

// ==================== HISTORY ====================
export const getHistory = () => api.get('/history');
export const clearHistory = () => api.delete('/history');
export const deleteHistoryItem = (id) => api.delete(`/history/${id}`);

// ==================== COMMENTS ====================
export const getComments = (storyId) => api.get(`/comments/story/${storyId}`);
export const getChapterComments = (storyId, chapterNumber) => 
  api.get(`/comments/story/${storyId}/chapter/${chapterNumber}`);
export const createComment = (data) => api.post('/comments', data);
export const updateComment = (id, data) => api.put(`/comments/${id}`, data);
export const deleteComment = (id) => api.delete(`/comments/${id}`);

// ==================== COMMENT LIKE/DISLIKE (THÊM MỚI) ====================
export const likeComment = async (commentId) => {
  const response = await api.post(`/comments/${commentId}/like`);
  return response.data;
};

export const dislikeComment = async (commentId) => {
  const response = await api.post(`/comments/${commentId}/dislike`);
  return response.data;
};

// ==================== ADMIN - USERS ====================
export const getUsers = () => api.get('/users');
export const updateUserRole = (userId, role) => api.put(`/users/${userId}/role`, { role });

// ==================== SEARCH ====================
export const searchStories = (params) => api.get('/stories/search', { params });
export const getCategories = () => api.get('/categories');

// ==================== FAVORITES ====================
export const toggleFavorite = (data) => api.post('/favorites/toggle', data);
export const getFavorites = () => api.get('/favorites');
export const checkFavorite = (storyId) => api.get(`/favorites/check/${storyId}`);

// ==================== RATING ====================
export const rateStory = async (storyId, value) => {
  const response = await api.post(`/stories/${storyId}/rate`, { value });
  return response.data;
};

export default api;