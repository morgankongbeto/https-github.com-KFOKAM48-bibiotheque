package com.ibizabroker.bibliotheque.controller;

import com.ibizabroker.bibliotheque.dto.ReservationRequest;
import com.ibizabroker.bibliotheque.dto.ReservationResponse;
import com.ibizabroker.bibliotheque.entity.ReservationStatus;
import com.ibizabroker.bibliotheque.service.ReservationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Réservations", description = "Gestion des réservations de livres indisponibles.")
@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    @Autowired
    private ReservationService reservationService;

    @Operation(
            summary = "Créer une réservation",
            description = "Crée une réservation pour un livre indisponible. Le client envoie seulement livreId et adherentId; les dates et le statut sont calculés par le serveur."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Réservation créée"),
            @ApiResponse(responseCode = "400", description = "livreId ou adherentId manquant"),
            @ApiResponse(responseCode = "404", description = "Livre ou adhérent introuvable"),
            @ApiResponse(responseCode = "409", description = "Règle de gestion violée")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @PostMapping
    public ResponseEntity<ReservationResponse> createReservation(@RequestBody ReservationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reservationService.createReservation(request));
    }

    @Operation(
            summary = "Lister les réservations",
            description = "Retourne les réservations. La liste peut être filtrée par statut et/ou par identifiant d'adhérent."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Réservations retournées")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @GetMapping
    public List<ReservationResponse> getReservations(
            @RequestParam(required = false) ReservationStatus statut,
            @RequestParam(required = false) Integer adherentId
    ) {
        return reservationService.getReservations(statut, adherentId);
    }

    @Operation(
            summary = "Lister les réservations expirées",
            description = "Met à jour les réservations actives dont la date d'expiration est dépassée, puis retourne celles qui sont au statut EXPIREE."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Réservations expirées retournées")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @GetMapping("/expirees")
    public List<ReservationResponse> getExpiredReservations() {
        return reservationService.getExpiredReservations();
    }

    @Operation(summary = "Consulter une réservation", description = "Retourne le détail d'une réservation à partir de son identifiant.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Réservation retournée"),
            @ApiResponse(responseCode = "404", description = "Réservation introuvable")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @GetMapping("/{id}")
    public ReservationResponse getReservationById(@PathVariable Integer id) {
        return reservationService.getReservationById(id);
    }

    @Operation(summary = "Annuler une réservation", description = "Annule une réservation uniquement si son statut est EN_ATTENTE ou DISPONIBLE.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Réservation annulée"),
            @ApiResponse(responseCode = "404", description = "Réservation introuvable"),
            @ApiResponse(responseCode = "409", description = "Réservation non annulable")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @PatchMapping("/{id}/annuler")
    public ReservationResponse cancelReservation(@PathVariable Integer id) {
        return reservationService.cancelReservation(id);
    }

    @Operation(summary = "Supprimer une réservation", description = "Supprime définitivement une réservation à partir de son identifiant.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Réservation supprimée"),
            @ApiResponse(responseCode = "404", description = "Réservation introuvable")
    })
    @PreAuthorize("hasAnyRole('BIBLIOTHECAIRE', 'Admin')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReservation(@PathVariable Integer id) {
        reservationService.deleteReservation(id);
        return ResponseEntity.noContent().build();
    }
}
