import { Component, OnInit } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { Books } from '../_model/books';
import { ReservationRequest, ReservationResponse, ReservationStatus } from '../_model/reservation';
import { Users } from '../_model/users';
import { BooksService } from '../_service/books.service';
import { ReservationService } from '../_service/reservation.service';
import { UsersService } from '../_service/users.service';

type ReservationFilter = 'TOUS' | ReservationStatus;

@Component({
  selector: 'app-reservations',
  templateUrl: './reservations.component.html',
  styleUrls: ['./reservations.component.css']
})
export class ReservationsComponent implements OnInit {

  reservations: ReservationResponse[] = [];
  books: Books[] = [];
  users: Users[] = [];
  statusOptions: ReservationFilter[] = ['TOUS', 'EN_ATTENTE', 'DISPONIBLE', 'ANNULEE', 'EXPIREE', 'HONOREE'];
  selectedStatus: ReservationFilter = 'TOUS';
  loading = false;
  saving = false;
  cancelling = false;
  deleting = false;
  errorMessage = '';
  formMessage = '';
  successMessage = '';
  reservationToCancel: ReservationResponse | null = null;
  reservationToDelete: ReservationResponse | null = null;
  selectedReservation: ReservationResponse | null = null;

  constructor(
    private reservationService: ReservationService,
    private booksService: BooksService,
    private usersService: UsersService
  ) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    forkJoin({
      reservations: this.getReservationsRequest(),
      books: this.booksService.getBooksList(),
      users: this.usersService.getUsersList()
    }).subscribe({
      next: data => {
        this.reservations = data.reservations;
        this.books = data.books;
        this.users = data.users;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, 'Le serveur est injoignable. Vérifiez que le backend est démarré.');
        this.loading = false;
      }
    });
  }

  onFilterChange(): void {
    this.loadReservations();
  }

  createReservation(request: ReservationRequest): void {
    this.saving = true;
    this.formMessage = '';
    this.successMessage = '';

    this.reservationService.createReservation(request).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Réservation créée avec succès.';
        this.loadReservations();
      },
      error: error => {
        this.formMessage = this.extractErrorMessage(
          error,
          'La réservation n’a pas pu être créée. Vérifiez le livre et l’adhérent puis réessayez.'
        );
        this.saving = false;
      }
    });
  }

  cancelReservation(reservation: ReservationResponse): void {
    this.reservationToCancel = reservation;
  }

  viewReservation(reservation: ReservationResponse): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.reservationService.getReservationById(reservation.id).subscribe({
      next: reservationDetails => {
        this.selectedReservation = reservationDetails;
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, 'Cette réservation est introuvable.');
      }
    });
  }

  closeDetailsModal(): void {
    this.selectedReservation = null;
  }

  closeCancelModal(): void {
    if (this.cancelling) {
      return;
    }

    this.reservationToCancel = null;
  }

  confirmCancelReservation(): void {
    if (this.reservationToCancel === null) {
      return;
    }

    const reservation = this.reservationToCancel;
    this.cancelling = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.reservationService.cancelReservation(reservation.id).subscribe({
      next: updatedReservation => {
        this.reservations = this.reservations.map(item =>
          item.id === updatedReservation.id ? updatedReservation : item
        );
        this.successMessage = 'Réservation annulée avec succès.';
        this.reservationToCancel = null;
        this.cancelling = false;
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, 'La réservation n’a pas pu être annulée.');
        this.cancelling = false;
        this.reservationToCancel = null;
      }
    });
  }

  deleteReservation(reservation: ReservationResponse): void {
    this.reservationToDelete = reservation;
  }

  closeDeleteModal(): void {
    if (this.deleting) {
      return;
    }

    this.reservationToDelete = null;
  }

  confirmDeleteReservation(): void {
    if (this.reservationToDelete === null) {
      return;
    }

    const reservation = this.reservationToDelete;
    this.deleting = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.reservationService.deleteReservation(reservation.id).subscribe({
      next: () => {
        this.reservations = this.reservations.filter(item => item.id !== reservation.id);
        this.successMessage = 'Réservation supprimée avec succès.';
        this.reservationToDelete = null;
        this.deleting = false;
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, 'La réservation n’a pas pu être supprimée.');
        this.reservationToDelete = null;
        this.deleting = false;
      }
    });
  }

  loadReservations(): void {
    this.loading = true;
    this.errorMessage = '';

    this.getReservationsRequest().subscribe({
      next: reservations => {
        this.reservations = reservations;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, 'Le serveur est injoignable. Vérifiez que le backend est démarré.');
        this.loading = false;
      }
    });
  }

  private getSelectedStatus(): ReservationStatus | undefined {
    return this.selectedStatus === 'TOUS' ? undefined : this.selectedStatus;
  }

  private getReservationsRequest(): Observable<ReservationResponse[]> {
    if (this.selectedStatus === 'EXPIREE') {
      return this.reservationService.getExpiredReservations();
    }

    return this.reservationService.getReservations(this.getSelectedStatus());
  }

  private extractErrorMessage(error: any, fallback: string): string {
    if (error && error.error && error.error.message) {
      return this.toReadableMessage(error.error.message, fallback);
    }

    if (error && error.status === 0) {
      return 'Le serveur est injoignable. Vérifiez que le backend est démarré.';
    }

    return fallback;
  }

  private toReadableMessage(message: string, fallback: string): string {
    const technicalWords = [
      'could not execute statement',
      'ConstraintViolationException',
      'DataIntegrityViolationException',
      'nested exception',
      'SQL [',
      'detached entity'
    ];

    if (technicalWords.some(word => message.includes(word))) {
      return fallback;
    }

    return message;
  }
}
