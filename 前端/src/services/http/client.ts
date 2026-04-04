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
    if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
      console.error('无法连接到后端服务，请确保后端服务已启动');
    } else if (error.code === 'ECONNABORTED') {
      console.error('请求超时，请检查网络连接');
    }
    return Promise.reject(error);
  }
);

export default client;
