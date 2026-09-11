package com.ibizabroker.bibliotheque.service;

import com.ibizabroker.bibliotheque.dao.BooksRepository;
import com.ibizabroker.bibliotheque.dao.ReservationRepository;
import com.ibizabroker.bibliotheque.dao.UsersRepository;
import com.ibizabroker.bibliotheque.dto.ReservationRequest;
import com.ibizabroker.bibliotheque.dto.ReservationResponse;
import com.ibizabroker.bibliotheque.entity.Books;
import com.ibizabroker.bibliotheque.entity.Reservation;
import com.ibizabroker.bibliotheque.entity.ReservationStatus;
import com.ibizabroker.bibliotheque.entity.Users;
import com.ibizabroker.bibliotheque.exceptions.BusinessException;
import com.ibizabroker.bibliotheque.exceptions.ForbiddenException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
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

    @BeforeEach
    void setUpSecurityContext() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        "bibliothecaire",
                        null,
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_BIBLIOTHECAIRE"))
                )
        );
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createReservationShouldAllowThirdActiveReservationWhenAdherentHasTwoActiveReservations() {
        ReservationRequest request = new ReservationRequest();
        request.setLivreId(10);
        request.setAdherentId(1);

        Books livre = new Books();
        livre.setBookId(10);
        livre.setBookName("Livre indisponible");
        livre.setNoOfCopies(0);

        Users adherent = new Users();
        adherent.setUserId(1);
        adherent.setUsername("adherent");

        Users bibliothecaire = new Users();
        bibliothecaire.setUserId(99);
        bibliothecaire.setUsername("bibliothecaire");

        when(reservationRepository.findByStatutInAndDateExpirationBefore(any(), any()))
                .thenReturn(Collections.emptyList());
        when(usersRepository.findByUsername("bibliothecaire")).thenReturn(Optional.of(bibliothecaire));
        when(booksRepository.findById(10)).thenReturn(Optional.of(livre));
        when(usersRepository.findById(1)).thenReturn(Optional.of(adherent));
        when(reservationRepository.existsByLivreBookIdAndAdherentUserIdAndStatutIn(eq(10), eq(1), any()))
                .thenReturn(false);
        when(reservationRepository.countByAdherentUserIdAndStatutIn(eq(1), any()))
                .thenReturn(2L);
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(invocation -> {
            Reservation reservation = invocation.getArgument(0);
            reservation.setId(100);
            return reservation;
        });

        ReservationResponse response = reservationService.createReservation(request);

        assertEquals(100, response.getId());
        assertEquals(ReservationStatus.EN_ATTENTE, response.getStatut());
        assertNotNull(response.getDateReservation());
        assertNotNull(response.getDateExpiration());
        verify(reservationRepository).save(any(Reservation.class));
    }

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

        Users bibliothecaire = new Users();
        bibliothecaire.setUserId(99);
        bibliothecaire.setUsername("bibliothecaire");

        when(reservationRepository.findByStatutInAndDateExpirationBefore(any(), any()))
                .thenReturn(Collections.emptyList());
        when(usersRepository.findByUsername("bibliothecaire")).thenReturn(Optional.of(bibliothecaire));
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

    @Test
    void adherentCannotCreateReservationForAnotherAdherent() {
        authenticateAsAdherent();

        ReservationRequest request = new ReservationRequest();
        request.setLivreId(10);
        request.setAdherentId(2);

        Users connectedAdherent = new Users();
        connectedAdherent.setUserId(1);
        connectedAdherent.setUsername("adherent");

        when(reservationRepository.findByStatutInAndDateExpirationBefore(any(), any()))
                .thenReturn(Collections.emptyList());
        when(usersRepository.findByUsername("adherent")).thenReturn(Optional.of(connectedAdherent));

        ForbiddenException exception = assertThrows(
                ForbiddenException.class,
                () -> reservationService.createReservation(request)
        );

        assertEquals("Vous ne pouvez pas créer une réservation pour un autre adhérent.", exception.getMessage());
        verify(booksRepository, never()).findById(any());
    }

    @Test
    void adherentCanOnlyListOwnReservations() {
        authenticateAsAdherent();

        Users connectedAdherent = new Users();
        connectedAdherent.setUserId(1);
        connectedAdherent.setUsername("adherent");

        when(reservationRepository.findByStatutInAndDateExpirationBefore(any(), any()))
                .thenReturn(Collections.emptyList());
        when(usersRepository.findByUsername("adherent")).thenReturn(Optional.of(connectedAdherent));
        when(reservationRepository.findByAdherentUserId(1)).thenReturn(Collections.emptyList());

        reservationService.getReservations(null, null);

        verify(reservationRepository).findByAdherentUserId(1);
        verify(reservationRepository, never()).findAll();
    }

    @Test
    void adherentCannotReadAnotherAdherentReservation() {
        authenticateAsAdherent();

        Users connectedAdherent = new Users();
        connectedAdherent.setUserId(1);
        connectedAdherent.setUsername("adherent");

        Users otherAdherent = new Users();
        otherAdherent.setUserId(2);
        otherAdherent.setUsername("autre");

        Books livre = new Books();
        livre.setBookId(10);
        livre.setBookName("Livre indisponible");

        Reservation reservation = new Reservation();
        reservation.setId(5);
        reservation.setLivre(livre);
        reservation.setAdherent(otherAdherent);
        reservation.setStatut(ReservationStatus.EN_ATTENTE);

        when(reservationRepository.findByStatutInAndDateExpirationBefore(any(), any()))
                .thenReturn(Collections.emptyList());
        when(reservationRepository.findById(5)).thenReturn(Optional.of(reservation));
        when(usersRepository.findByUsername("adherent")).thenReturn(Optional.of(connectedAdherent));

        ForbiddenException exception = assertThrows(
                ForbiddenException.class,
                () -> reservationService.getReservationById(5)
        );

        assertEquals("Vous ne pouvez accéder qu'à vos propres réservations.", exception.getMessage());
    }

    private void authenticateAsAdherent() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        "adherent",
                        null,
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADHERENT"))
                )
        );
    }
}
