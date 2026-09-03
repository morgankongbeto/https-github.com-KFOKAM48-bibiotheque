import apiClient from '../../../shared/api/client';
import type { User } from '../../../shared/types';

const BASE = '/admin/users';

export const usersApi = {
  list: () => apiClient.get<User[]>(BASE).then((r) => r.data),
  getById: (id: number) => apiClient.get<User>(`${BASE}/${id}`).then((r) => r.data),
  create: (user: Omit<User, 'userId'>) => apiClient.post(BASE, user).then((r) => r.data),
  update: (id: number, user: Partial<User>) => apiClient.put(`${BASE}/${id}`, user).then((r) => r.data),
};
