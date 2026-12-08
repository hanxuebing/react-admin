import { http } from '@/api/http';
import type { UserProfile } from '@/stores/auth-store';

export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResult {
  token: string;
  user: UserProfile;
}

export function loginApi(params: LoginParams): Promise<LoginResult> {
  return http.post('/auth/login', params);
}

export function fetchMeApi(): Promise<UserProfile> {
  return http.get('/auth/me');
}
