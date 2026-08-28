export type ReservationStatus = 'EN_ATTENTE' | 'DISPONIBLE' | 'ANNULEE' | 'EXPIREE' | 'HONOREE';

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
