export interface Book {
  bookId: number;
  bookName: string;
  bookAuthor: string;
  bookGenre: string;
  noOfCopies: number;
}

export interface User {
  userId: number;
  username: string;
  name: string;
  password: string;
  role: { roleName: string }[];
}

export interface Borrow {
  borrowId: number;
  bookId: number;
  userId: number;
  issueDate: Date | string;
  returnDate: Date | string | null;
  dueDate: Date | string;
}

export type ReservationStatus =
  | 'EN_ATTENTE'
  | 'DISPONIBLE'
  | 'ANNULEE'
  | 'EXPIREE'
  | 'HONOREE';

export interface ReservationRequest {
  livreId: number;
  adherentId: number;
}

export interface ReservationResponse {
  id: number;
  livreId: number;
  livreNom: string;
  adherentId: number;
  adherentUsername: string;
  dateReservation: Date | string;
  dateExpiration: Date | string;
  statut: ReservationStatus;
}
