package com.ibizabroker.bibliotheque.controller;

import com.ibizabroker.bibliotheque.dao.BooksRepository;
import com.ibizabroker.bibliotheque.entity.Books;
import com.ibizabroker.bibliotheque.exceptions.NotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "Livres", description = "Gestion des livres de la bibliothèque.")
@RestController
@RequestMapping("/admin")
public class BooksController {

    @Autowired
    private BooksRepository booksRepository;

    @Operation(summary = "Lister les livres", description = "Retourne tous les livres enregistrés dans la bibliothèque.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Liste des livres retournée")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @GetMapping("/books")
    public List<Books> getAllBooks(){
        return booksRepository.findAll();
    }

    @Operation(summary = "Consulter un livre", description = "Retourne le détail d'un livre à partir de son identifiant.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Livre trouvé"),
            @ApiResponse(responseCode = "404", description = "Livre introuvable")
    })
    @PreAuthorize("hasAnyRole('ADHERENT', 'BIBLIOTHECAIRE', 'Admin')")
    @GetMapping("/books/{id}")
    public ResponseEntity<Books> getBookById(@PathVariable Integer id) {
        Books book = booksRepository.findById(id).orElseThrow(() -> new NotFoundException("Book with id "+ id +" does not exist."));
        return ResponseEntity.ok(book);
    }

    @Operation(summary = "Créer un livre", description = "Ajoute un nouveau livre avec son auteur, son genre et son nombre d'exemplaires.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Livre créé"),
            @ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
            @ApiResponse(responseCode = "403", description = "Accès refusé")
    })
    @PreAuthorize("hasAnyRole('BIBLIOTHECAIRE', 'Admin')")
    @PostMapping("/books")
    public Books createBook(@RequestBody Books book) {
        return booksRepository.save(book);
    }

    @Operation(summary = "Modifier un livre", description = "Met à jour les informations d'un livre existant.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Livre modifié"),
            @ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
            @ApiResponse(responseCode = "403", description = "Accès refusé"),
            @ApiResponse(responseCode = "404", description = "Livre introuvable")
    })
    @PreAuthorize("hasAnyRole('BIBLIOTHECAIRE', 'Admin')")
    @PutMapping("/books/{id}")
    public ResponseEntity<Books> updateBook(@PathVariable Integer id, @RequestBody Books bookDetails) {
        Books book = booksRepository.findById(id).orElseThrow(() -> new NotFoundException("Book with id "+ id +" does not exist."));

        book.setBookName(bookDetails.getBookName());
        book.setBookAuthor(bookDetails.getBookAuthor());
        book.setBookGenre(bookDetails.getBookGenre());
        book.setNoOfCopies(bookDetails.getNoOfCopies());

        Books updatedBook = booksRepository.save(book);
        return ResponseEntity.ok(updatedBook);
    }

    @Operation(summary = "Supprimer un livre", description = "Supprime définitivement un livre à partir de son identifiant.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Livre supprimé"),
            @ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
            @ApiResponse(responseCode = "403", description = "Accès refusé"),
            @ApiResponse(responseCode = "404", description = "Livre introuvable")
    })
    @PreAuthorize("hasAnyRole('BIBLIOTHECAIRE', 'Admin')")
    @DeleteMapping("/books/{id}")
    public ResponseEntity<Map<String, Boolean>> deleteBook(@PathVariable Integer id) {
        Books book = booksRepository.findById(id).orElseThrow(() -> new NotFoundException("Book with id "+ id +" does not exist."));

        booksRepository.delete(book);
        Map<String, Boolean> response = new HashMap<>();
        response.put("deleted", Boolean.TRUE);
        return ResponseEntity.ok(response);
    }
}
