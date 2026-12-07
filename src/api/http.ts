import axios, { type AxiosInstance } from 'axios';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/auth-store';
import { useTabsStore } from '@/stores/tabs-store';
import { createMockAdapter } from './mock';

export interface ApiEnvelope<T> {
  code: number;
  data: T;
  message: string;
}

export const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15_000,
});

// Single-file local mock switch (delete this block and src/api/mock.ts when connecting to a real backend)
if (import.meta.env.VITE_USE_MOCK === 'true' || import.meta.env.MODE === 'test') {
  http.defaults.adapter = createMockAdapter();
}

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => {
    const payload = response.data as ApiEnvelope<unknown>;
    if (payload && typeof payload === 'object' && 'code' in payload) {
      if (payload.code !== 0) {
        const errMsg = payload.message || '请求失败';
        toast.error(errMsg);
        return Promise.reject(new Error(errMsg));
      }
      return payload.data as never;
    }
    return response.data;
  },
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      useAuthStore.getState().clearSession();
      useTabsStore.getState().resetTabs();
      toast.error('登录状态已失效，请重新登录');
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    } else {
      const msg = error?.response?.data?.message || error?.message || '网络请求异常';
      toast.error(msg);
    }
    return Promise.reject(error);
  },
);
