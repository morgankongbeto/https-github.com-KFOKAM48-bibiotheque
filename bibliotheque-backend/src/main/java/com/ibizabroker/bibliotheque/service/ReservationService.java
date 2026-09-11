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
import com.ibizabroker.bibliotheque.exceptions.BadRequestException;
import com.ibizabroker.bibliotheque.exceptions.BusinessException;
import com.ibizabroker.bibliotheque.exceptions.ForbiddenException;
import com.ibizabroker.bibliotheque.exceptions.NotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReservationService {

    private static final List<ReservationStatus> ACTIVE_STATUSES = Arrays.asList(
            ReservationStatus.EN_ATTENTE,
            ReservationStatus.DISPONIBLE
    );

    private static final List<ReservationStatus> FINAL_STATUSES = Arrays.asList(
            ReservationStatus.ANNULEE,
            ReservationStatus.EXPIREE,
            ReservationStatus.HONOREE
    );

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private BooksRepository booksRepository;

    @Autowired
    private UsersRepository usersRepository;

    @Transactional
    public ReservationResponse createReservation(ReservationRequest request) {
        validateCreateRequest(request);
        expireOutdatedReservations();
        Users currentUser = getAuthenticatedUser();

        if (isAdherentOnly() && !currentUser.getUserId().equals(request.getAdherentId())) {
            throw new ForbiddenException("Vous ne pouvez pas créer une réservation pour un autre adhérent.");
        }

        Books livre = booksRepository.findById(request.getLivreId())
                .orElseThrow(() -> new NotFoundException("Aucun livre trouvé avec l'id " + request.getLivreId() + "."));
        Users adherent = usersRepository.findById(request.getAdherentId())
                .orElseThrow(() -> new NotFoundException("Aucun adhérent trouvé avec l'id " + request.getAdherentId() + "."));

        if (livre.getNoOfCopies() != null && livre.getNoOfCopies() > 0) {
            throw new BusinessException("Ce livre est disponible, il ne peut pas être réservé.");
        }

        boolean alreadyReserved = reservationRepository.existsByLivreBookIdAndAdherentUserIdAndStatutIn(
                request.getLivreId(),
                request.getAdherentId(),
                ACTIVE_STATUSES
        );
        if (alreadyReserved) {
            throw new BusinessException("RG-02: cet adhérent a déjà une réservation active pour ce livre.");
        }

        long activeReservations = reservationRepository.countByAdherentUserIdAndStatutIn(
                request.getAdherentId(),
                ACTIVE_STATUSES
        );
        if (activeReservations >= 3) {
            throw new BusinessException("RG-03: cet adhérent a déjà 3 réservations actives.");
        }

        Date dateReservation = new Date();

        Reservation reservation = new Reservation();
        reservation.setLivre(livre);
        reservation.setAdherent(adherent);
        reservation.setDateReservation(dateReservation);
        reservation.setDateExpiration(calculateExpirationDate(dateReservation));
        reservation.setStatut(ReservationStatus.EN_ATTENTE);

        return toResponse(reservationRepository.save(reservation));
    }

    @Transactional
    public List<ReservationResponse> getReservations(ReservationStatus statut, Integer adherentId) {
        expireOutdatedReservations();
        Users currentUser = getAuthenticatedUser();

        if (isAdherentOnly()) {
            if (adherentId != null && !currentUser.getUserId().equals(adherentId)) {
                throw new ForbiddenException("Vous ne pouvez consulter que vos propres réservations.");
            }
            adherentId = currentUser.getUserId();
        }

        List<Reservation> reservations;

        if (statut != null && adherentId != null) {
            reservations = reservationRepository.findByStatutAndAdherentUserId(statut, adherentId);
        } else if (statut != null) {
            reservations = reservationRepository.findByStatut(statut);
        } else if (adherentId != null) {
            reservations = reservationRepository.findByAdherentUserId(adherentId);
        } else {
            reservations = reservationRepository.findAll();
        }

        return reservations.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public List<ReservationResponse> getExpiredReservations() {
        expireOutdatedReservations();
        Users currentUser = getAuthenticatedUser();

        if (isAdherentOnly()) {
            return reservationRepository.findByStatutAndAdherentUserId(ReservationStatus.EXPIREE, currentUser.getUserId()).stream()
                    .map(this::toResponse)
                    .collect(Collectors.toList());
        }

        return reservationRepository.findByStatut(ReservationStatus.EXPIREE).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ReservationResponse getReservationById(Integer id) {
        expireOutdatedReservations();

        Reservation reservation = findReservation(id);
        checkReservationAccess(reservation);
        return toResponse(reservation);
    }

    @Transactional
    public ReservationResponse cancelReservation(Integer id) {
        expireOutdatedReservations();

        Reservation reservation = findReservation(id);
        checkReservationAccess(reservation);

        if (FINAL_STATUSES.contains(reservation.getStatut())) {
            throw new BusinessException("Cette réservation est terminée et ne peut plus changer d'état.");
        }

        if (!ACTIVE_STATUSES.contains(reservation.getStatut())) {
            throw new BusinessException("Cette réservation ne peut pas être annulée.");
        }

        reservation.setStatut(ReservationStatus.ANNULEE);
        return toResponse(reservationRepository.save(reservation));
    }

    @Transactional
    public void deleteReservation(Integer id) {
        expireOutdatedReservations();

        Reservation reservation = findReservation(id);
        if (!isBibliothecaire()) {
            throw new ForbiddenException("Seul un bibliothécaire peut supprimer une réservation.");
        }
        reservationRepository.delete(reservation);
    }

    @Transactional
    public void expireOutdatedReservations() {
        List<Reservation> outdatedReservations = reservationRepository.findByStatutInAndDateExpirationBefore(
                ACTIVE_STATUSES,
                new Date()
        );

        outdatedReservations.forEach(reservation -> reservation.setStatut(ReservationStatus.EXPIREE));
        reservationRepository.saveAll(outdatedReservations);
    }

    private void validateCreateRequest(ReservationRequest request) {
        if (request == null) {
            throw new BadRequestException("livreId et adherentId sont obligatoires.");
        }
        if (request.getLivreId() == null) {
            throw new BadRequestException("livreId est obligatoire.");
        }
        if (request.getAdherentId() == null) {
            throw new BadRequestException("adherentId est obligatoire.");
        }
    }

    private Reservation findReservation(Integer id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Aucune réservation trouvée avec l'id " + id + "."));
    }

    private Users getAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            throw new ForbiddenException("Vous devez être connecté pour accéder aux réservations.");
        }

        return usersRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new NotFoundException("Utilisateur connecté introuvable."));
    }

    private void checkReservationAccess(Reservation reservation) {
        if (isAdherentOnly() && !reservation.getAdherent().getUserId().equals(getAuthenticatedUser().getUserId())) {
            throw new ForbiddenException("Vous ne pouvez accéder qu'à vos propres réservations.");
        }
    }

    private boolean isBibliothecaire() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null && authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(authority -> "ROLE_BIBLIOTHECAIRE".equals(authority) || "ROLE_Admin".equals(authority));
    }

    private boolean isAdherent() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null && authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch("ROLE_ADHERENT"::equals);
    }

    private boolean isAdherentOnly() {
        return isAdherent() && !isBibliothecaire();
    }

    private Date calculateExpirationDate(Date dateReservation) {
        Calendar calendar = Calendar.getInstance();
        calendar.setTime(dateReservation);
        calendar.add(Calendar.DATE, 7);
        return calendar.getTime();
    }

    private ReservationResponse toResponse(Reservation reservation) {
        ReservationResponse response = new ReservationResponse();
        response.setId(reservation.getId());
        response.setLivreId(reservation.getLivre().getBookId());
        response.setLivreNom(reservation.getLivre().getBookName());
        response.setAdherentId(reservation.getAdherent().getUserId());
        response.setAdherentUsername(reservation.getAdherent().getUsername());
        response.setDateReservation(reservation.getDateReservation());
        response.setDateExpiration(reservation.getDateExpiration());
        response.setStatut(reservation.getStatut());
        return response;
    }
}
