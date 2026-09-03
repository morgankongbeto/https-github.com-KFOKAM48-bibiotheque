import apiClient from '../../../shared/api/client';
import type { Borrow } from '../../../shared/types';

const BASE = '/borrow';

export const borrowApi = {
  list: () => apiClient.get<Borrow[]>(BASE).then((r) => r.data),
  borrow: (borrow: Partial<Borrow>) => apiClient.post(BASE, borrow).then((r) => r.data),
  returnBook: (borrow: Partial<Borrow>) => apiClient.put(BASE, borrow).then((r) => r.data),
  getByUser: (userId: number) => apiClient.get<Borrow[]>(`${BASE}/user/${userId}`).then((r) => r.data),
  getByBook: (bookId: number) => apiClient.get<Borrow[]>(`${BASE}/book/${bookId}`).then((r) => r.data),
};
