package com.ibizabroker.bibliotheque.controller;

import com.ibizabroker.bibliotheque.dto.UserRequest;
import com.ibizabroker.bibliotheque.entity.Users;
import com.ibizabroker.bibliotheque.service.UsersService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Utilisateurs", description = "Gestion des adhérents et administrateurs de la bibliothèque.")
@RestController
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private UsersService usersService;

    @Operation(summary = "Créer un utilisateur", description = "Crée un utilisateur sans accepter d'id fourni par le client. Le username et le name doivent être uniques.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Utilisateur créé"),
            @ApiResponse(responseCode = "400", description = "Requête invalide"),
            @ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
            @ApiResponse(responseCode = "409", description = "Username ou name déjà utilisé")
    })
    @PreAuthorize("hasAnyRole('Admin', 'BIBLIOTHECAIRE')")
    @PostMapping("/users")
    public Users addUserByAdmin(@RequestBody UserRequest user) {
        return usersService.createUser(user);
    }

    @Operation(summary = "Lister les utilisateurs", description = "Retourne tous les utilisateurs enregistrés.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Liste des utilisateurs retournée"),
            @ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
            @ApiResponse(responseCode = "403", description = "Accès refusé")
    })
    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('Admin', 'BIBLIOTHECAIRE')")
    public List<Users> getAllUsers() {
        return usersService.getAllUsers();
    }

    @Operation(summary = "Consulter un utilisateur", description = "Retourne le détail d'un utilisateur à partir de son identifiant.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Utilisateur trouvé"),
            @ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
            @ApiResponse(responseCode = "403", description = "Accès refusé"),
            @ApiResponse(responseCode = "404", description = "Utilisateur introuvable")
    })
    @PreAuthorize("hasAnyRole('Admin', 'BIBLIOTHECAIRE')")
    @GetMapping("/users/{id}")
    public ResponseEntity<Users> getUserById(@PathVariable Integer id) {
        Users user = usersService.getUserById(id);
        return ResponseEntity.ok(user);
    }

    @Operation(summary = "Modifier un utilisateur", description = "Met à jour le nom, le username, le mot de passe ou les rôles d'un utilisateur. Le username et le name doivent rester uniques.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Utilisateur modifié"),
            @ApiResponse(responseCode = "400", description = "Requête invalide"),
            @ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
            @ApiResponse(responseCode = "403", description = "Accès refusé"),
            @ApiResponse(responseCode = "404", description = "Utilisateur introuvable"),
            @ApiResponse(responseCode = "409", description = "Username ou name déjà utilisé")
    })
    @PreAuthorize("hasAnyRole('Admin', 'BIBLIOTHECAIRE')")
    @PutMapping("/users/{id}")
    public ResponseEntity<Users> updateUser(@PathVariable Integer id, @RequestBody UserRequest userDetails) {
        Users updatedUser = usersService.updateUser(id, userDetails);
        return ResponseEntity.ok(updatedUser);
    }
}
