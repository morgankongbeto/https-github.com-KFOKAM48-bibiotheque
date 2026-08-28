import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReservationResponse } from '../_model/reservation';

@Component({
  selector: 'app-reservations-list',
  templateUrl: './reservations-list.component.html',
  styleUrls: ['./reservations-list.component.css']
})
export class ReservationsListComponent {

  @Input() reservations: ReservationResponse[] = [];
  @Output() viewReservation = new EventEmitter<ReservationResponse>();
  @Output() cancelReservation = new EventEmitter<ReservationResponse>();
  @Output() deleteReservation = new EventEmitter<ReservationResponse>();

  canCancel(reservation: ReservationResponse): boolean {
    return reservation.statut === 'EN_ATTENTE' || reservation.statut === 'DISPONIBLE';
  }

  onCancel(reservation: ReservationResponse): void {
    this.cancelReservation.emit(reservation);
  }

  onView(reservation: ReservationResponse): void {
    this.viewReservation.emit(reservation);
  }

  onDelete(reservation: ReservationResponse): void {
    this.deleteReservation.emit(reservation);
  }
}
