// frontend/src/services/userService.js
import { api } from './api';

export const getUserProfile = async (userId) => {
  return api.get(`/users/${userId}`);
};

export const updateUser = async (userId, data) => {
  return api.put(`/users/${userId}`, data);
};

export const deleteUser = async (userId) => {
  return api.delete(`/users/${userId}`);
};

export const getAllUsers = async () => {
  return api.get('/users');
};