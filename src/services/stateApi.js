import { apiGet, apiPut } from './apiClient.js';

export async function fetchPortalState() {
  return apiGet('/state');
}

export async function savePortalState(state) {
  return apiPut('/state', { state });
}
