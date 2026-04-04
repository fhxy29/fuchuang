import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 15000
});

client.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('career-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      const message =
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : error.message || '请求失败，请稍后重试';
      return Promise.reject(new Error(message));
    }

    return Promise.reject(error);
  }
);

export default client;
