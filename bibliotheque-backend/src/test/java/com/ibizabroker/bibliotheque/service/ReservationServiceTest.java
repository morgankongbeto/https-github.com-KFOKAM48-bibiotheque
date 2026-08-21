package com.ibizabroker.bibliotheque.service;

import com.ibizabroker.bibliotheque.dao.BooksRepository;
import com.ibizabroker.bibliotheque.dao.ReservationRepository;
import com.ibizabroker.bibliotheque.dao.UsersRepository;
import com.ibizabroker.bibliotheque.dto.ReservationRequest;
import com.ibizabroker.bibliotheque.entity.Books;
import com.ibizabroker.bibliotheque.entity.ReservationStatus;
import com.ibizabroker.bibliotheque.entity.Users;
import com.ibizabroker.bibliotheque.exceptions.BusinessException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private BooksRepository booksRepository;

    @Mock
    private UsersRepository usersRepository;

    @InjectMocks
    private ReservationService reservationService;

    @Test
    void createReservationShouldRejectWhenAdherentAlreadyHasThreeActiveReservations() {
        ReservationRequest request = new ReservationRequest();
        request.setLivreId(10);
        request.setAdherentId(1);

        Books livre = new Books();
        livre.setBookId(10);
        livre.setBookName("Livre indisponible");
        livre.setNoOfCopies(0);

        Users adherent = new Users();
        adherent.setUserId(1);
        adherent.setUsername("admin");

        when(reservationRepository.findByStatutInAndDateExpirationBefore(any(), any()))
                .thenReturn(Collections.emptyList());
        when(booksRepository.findById(10)).thenReturn(Optional.of(livre));
        when(usersRepository.findById(1)).thenReturn(Optional.of(adherent));
        when(reservationRepository.existsByLivreBookIdAndAdherentUserIdAndStatutIn(eq(10), eq(1), any()))
                .thenReturn(false);
        when(reservationRepository.countByAdherentUserIdAndStatutIn(eq(1), any()))
                .thenReturn(3L);

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> reservationService.createReservation(request)
        );

        assertEquals("RG-03: cet adhérent a déjà 3 réservations actives.", exception.getMessage());
        verify(reservationRepository, never()).save(any());
    }
}
