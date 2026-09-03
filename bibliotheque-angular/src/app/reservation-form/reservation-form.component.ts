import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Books } from '../_model/books';
import { Users } from '../_model/users';
import { ReservationRequest } from '../_model/reservation';

@Component({
  selector: 'app-reservation-form',
  templateUrl: './reservation-form.component.html',
  styleUrls: ['./reservation-form.component.css']
})
export class ReservationFormComponent {

  @Input() books: Books[] = [];
  @Input() users: Users[] = [];
  @Input() loading = false;
  @Input() message = '';
  @Output() createReservation = new EventEmitter<ReservationRequest>();

  livreId: number | null = null;
  adherentId: number | null = null;

  onSubmit(): void {
    if (this.livreId === null || this.adherentId === null) {
      return;
    }

    this.createReservation.emit({
      livreId: this.livreId,
      adherentId: this.adherentId
    });
  }
}
