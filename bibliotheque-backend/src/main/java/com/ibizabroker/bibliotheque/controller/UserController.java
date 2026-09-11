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
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Profil", description = "Gestion du profil de l'utilisateur connecté.")
@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UsersService usersService;

    @Operation(summary = "Consulter mon profil", description = "Retourne les informations de l'utilisateur connecté.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Profil retourné"),
            @ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    @GetMapping("/me")
    public ResponseEntity<Users> getMyProfile() {
        String username = getCurrentUsername();
        Users user = usersService.getUserByUsername(username);
        return ResponseEntity.ok(user);
    }

    @Operation(summary = "Modifier mon profil", description = "Met à jour le nom, le nom d'utilisateur ou le mot de passe de l'utilisateur connecté. Le username et le name doivent rester uniques.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Profil modifié"),
            @ApiResponse(responseCode = "400", description = "Requête invalide"),
            @ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
            @ApiResponse(responseCode = "409", description = "Username ou name déjà utilisé")
    })
    @PutMapping("/me")
    public ResponseEntity<Users> updateMyProfile(@RequestBody UserRequest userDetails) {
        String username = getCurrentUsername();
        Users updatedUser = usersService.updateMyProfile(username, userDetails);
        return ResponseEntity.ok(updatedUser);
    }

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication.getName();
    }
}
