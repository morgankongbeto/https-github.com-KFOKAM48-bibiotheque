package com.ibizabroker.bibliotheque.dao;

import com.ibizabroker.bibliotheque.entity.Reservation;
import com.ibizabroker.bibliotheque.entity.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.Date;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Integer> {

    List<Reservation> findByStatut(ReservationStatus statut);

    List<Reservation> findByAdherentUserId(Integer adherentId);

    List<Reservation> findByStatutAndAdherentUserId(ReservationStatus statut, Integer adherentId);

    List<Reservation> findByStatutInAndDateExpirationBefore(
            Collection<ReservationStatus> statuts,
            Date date
    );

    long countByAdherentUserIdAndStatutIn(Integer adherentId, Collection<ReservationStatus> statuts);

    boolean existsByLivreBookIdAndAdherentUserIdAndStatutIn(
            Integer livreId,
            Integer adherentId,
            Collection<ReservationStatus> statuts
    );
}
