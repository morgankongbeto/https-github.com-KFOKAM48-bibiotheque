import apiClient from '../../../shared/api/client';
import type { ReservationRequest, ReservationResponse, ReservationStatus } from '../../../shared/types';

const BASE = '/api/reservations';

export const reservationsApi = {
  list: (statut?: ReservationStatus) => {
    const params = statut ? { statut } : {};
    return apiClient.get<ReservationResponse[]>(BASE, { params }).then((r) => r.data);
  },
  getExpired: () => apiClient.get<ReservationResponse[]>(`${BASE}/expirees`).then((r) => r.data),
  getById: (id: number) => apiClient.get<ReservationResponse>(`${BASE}/${id}`).then((r) => r.data),
  create: (request: ReservationRequest) => apiClient.post<ReservationResponse>(BASE, request).then((r) => r.data),
  cancel: (id: number) => apiClient.patch<ReservationResponse>(`${BASE}/${id}/annuler`, {}).then((r) => r.data),
  delete: (id: number) => apiClient.delete<void>(`${BASE}/${id}`).then((r) => r.data),
};
