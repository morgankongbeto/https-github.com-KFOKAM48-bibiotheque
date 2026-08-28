import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ReservationRequest, ReservationResponse, ReservationStatus } from '../_model/reservation';
import { environment } from '../../environments/environment';



@Injectable({
  
  providedIn: 'root'
})


export class ReservationService {

  private baseURL: string = `${environment.apiUrl}/api/reservations`;

  constructor(private httpClient: HttpClient) { }

  getReservations(statut?: ReservationStatus): Observable<ReservationResponse[]> {
    let params = new HttpParams();

    if (statut) {
      params = params.set('statut', statut);
    }

    return this.httpClient.get<ReservationResponse[]>(this.baseURL, { params });
  }

  getExpiredReservations(): Observable<ReservationResponse[]> {
    return this.httpClient.get<ReservationResponse[]>(`${this.baseURL}/expirees`);
  }

  getReservationById(id: number): Observable<ReservationResponse> {
    return this.httpClient.get<ReservationResponse>(`${this.baseURL}/${id}`);
  }

  createReservation(request: ReservationRequest): Observable<ReservationResponse> {
    return this.httpClient.post<ReservationResponse>(this.baseURL, request);
  }

  cancelReservation(id: number): Observable<ReservationResponse> {
    return this.httpClient.patch<ReservationResponse>(`${this.baseURL}/${id}/annuler`, {});
  }

  deleteReservation(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.baseURL}/${id}`);
  }
}
