// frontend/src/services/memeService.js
import { api } from './api';

export const getMemes = async (page = 1, limit = 12, filters = {}) => {
  const params = new URLSearchParams({ page, limit, ...filters });
  return api.get(`/memes?${params}`);
};

export const getMyMemes = async (page = 1, limit = 12) => {
  return api.get(`/memes/my?page=${page}&limit=${limit}`);
};

export const createMeme = async (formData) => {
  return api.post('/memes', formData, true);
};

export const deleteMeme = async (id) => {
  return api.delete(`/memes/${id}`);
};

export const likeMeme = async (id) => {
  const response = await api.post(`/memes/${id}/like`);
  // S'assurer que la réponse a le bon format
  return {
    likes: response.likes || 0,
    liked: response.liked || false,
    likesArray: response.likesArray || []
  };
};

export const addComment = async (id, text) => {
  return api.post(`/memes/${id}/comment`, { text });
};