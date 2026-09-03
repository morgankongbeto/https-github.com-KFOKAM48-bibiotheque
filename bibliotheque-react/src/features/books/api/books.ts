import apiClient from '../../../shared/api/client';
import type { Book } from '../../../shared/types';

const BASE = '/admin/books';

export const booksApi = {
  list: () => apiClient.get<Book[]>(BASE).then((r) => r.data),
  getById: (id: number) => apiClient.get<Book>(`${BASE}/${id}`).then((r) => r.data),
  create: (book: Omit<Book, 'bookId'>) => apiClient.post(BASE, book).then((r) => r.data),
  update: (id: number, book: Book) => apiClient.put(`${BASE}/${id}`, book).then((r) => r.data),
  delete: (id: number) => apiClient.delete(`${BASE}/${id}`).then((r) => r.data),
};
