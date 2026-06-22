import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const apiClient = axios.create({ baseURL: API_URL });

apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }) as Promise<{ accessToken: string }>,
  register: (data: { name: string; email: string; password: string; tenantName: string }) =>
    apiClient.post('/auth/register', data) as Promise<{ accessToken: string }>,
};

export const analyticsApi = {
  getOverview: (days = 30) =>
    apiClient.get(`/analytics/overview?days=${days}`) as Promise<unknown>,
  getRecommendationMetrics: (days = 30) =>
    apiClient.get(`/analytics/recommendations?days=${days}`) as Promise<unknown>,
};

export const catalogApi = {
  listProducts: (page = 1, limit = 20) =>
    apiClient.get(`/catalog/products?page=${page}&limit=${limit}`) as Promise<unknown>,
  createProduct: (data: unknown) =>
    apiClient.post('/catalog/products', data) as Promise<unknown>,
};
