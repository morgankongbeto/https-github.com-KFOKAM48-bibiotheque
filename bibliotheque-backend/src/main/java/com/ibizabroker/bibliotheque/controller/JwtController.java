package com.ibizabroker.bibliotheque.controller;

import com.ibizabroker.bibliotheque.entity.JwtRequest;
import com.ibizabroker.bibliotheque.entity.JwtResponse;
import com.ibizabroker.bibliotheque.service.JwtService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Authentification", description = "Connexion utilisateur et génération du token JWT.")
@RestController
public class JwtController {

    @Autowired
    private JwtService jwtService;

    @Operation(
            summary = "Se connecter",
            description = "Vérifie le nom d'utilisateur et le mot de passe, puis retourne l'utilisateur connecté avec son token JWT."
    )
    @PostMapping("/authenticate")
    public JwtResponse createJwtToken(@RequestBody JwtRequest jwtRequest) throws Exception {
        return jwtService.createJwtToken(jwtRequest);
    }
}
