import { apiGet, apiPatch, apiPost } from './apiClient.js';

export async function loginUser(payload) {
  return apiPost('/auth/login', payload);
}

export async function registerUser(payload) {
  return apiPost('/auth/register', payload);
}

export async function getCurrentUser() {
  return apiGet('/auth/me');
}

export async function updateUserProfile(payload) {
  return apiPatch('/auth/profile', payload);
}

export async function forgotPassword(payload) {
  return apiPost('/auth/forgot-password', payload);
}

export async function resetPassword(payload) {
  return apiPost('/auth/reset-password', payload);
}
