package com.ibizabroker.bibliotheque.controller;

import com.ibizabroker.bibliotheque.entity.Borrow;
import com.ibizabroker.bibliotheque.service.BorrowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Emprunts", description = "Gestion des emprunts et retours de livres.")
@RestController
@RequestMapping("/borrow")
public class BorrowController {

    @Autowired
    private BorrowService borrowService;

    @Operation(summary = "Emprunter un livre", description = "Crée un emprunt, décrémente le nombre d'exemplaires et fixe une date d'échéance à 7 jours.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Emprunt créé ou message d'indisponibilité retourné")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @PostMapping
    public String borrowBook(@RequestBody Borrow borrow) {
        return borrowService.borrowBook(borrow);
    }

    @Operation(summary = "Lister les emprunts", description = "Retourne tous les emprunts enregistrés.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Liste des emprunts retournée")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @GetMapping
    public List<Borrow> getAllBorrow() {
        return borrowService.getAllBorrow();
    }

    @Operation(summary = "Rendre un livre", description = "Marque un emprunt comme retourné et incrémente le nombre d'exemplaires du livre.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Livre rendu")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @PutMapping
    public Borrow returnBook(@RequestBody Borrow borrow) {
        return borrowService.returnBook(borrow);
    }

    @Operation(summary = "Lister les emprunts d'un utilisateur", description = "Retourne les emprunts associés à un utilisateur donné.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Emprunts de l'utilisateur retournés")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @GetMapping("user/{id}")
    public List<Borrow> booksBorrowedByUser(@PathVariable Integer id) {
        return borrowService.getBooksBorrowedByUser(id);
    }

    @Operation(summary = "Lister l'historique d'un livre", description = "Retourne l'historique des emprunts associés à un livre donné.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Historique du livre retourné")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @GetMapping("book/{id}")
    public List<Borrow> bookBorrowHistory(@PathVariable Integer id) {
        return borrowService.getBookBorrowHistory(id);
    }
}
