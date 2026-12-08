import { http } from '@/api/http';

export interface UserRecord {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'active' | 'disabled';
  department: string;
  createdAt: string;
}

export interface UserListQuery {
  keyword?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export interface UserListResult {
  list: UserRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UpsertUserPayload {
  username: string;
  displayName: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'active' | 'disabled';
  department: string;
}

export function fetchUsers(params: UserListQuery): Promise<UserListResult> {
  return http.get('/users', { params });
}

export function createUser(payload: UpsertUserPayload): Promise<UserRecord> {
  return http.post('/users', payload);
}

export function updateUser(id: string, payload: UpsertUserPayload): Promise<UserRecord> {
  return http.put(`/users/${id}`, payload);
}

export function deleteUser(id: string): Promise<{ id: string }> {
  return http.delete(`/users/${id}`);
}
