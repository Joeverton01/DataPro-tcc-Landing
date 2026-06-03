import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

/**
 * Instancia central do axios.
 * Injeta automaticamente o token JWT salvo no localStorage em cada requisicao.
 */
export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('datapro_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
