package com.ibizabroker.bibliotheque.controller;

import com.ibizabroker.bibliotheque.configuration.CorsConfiguration;
import com.ibizabroker.bibliotheque.configuration.JwtAuthenticationEntryPoint;
import com.ibizabroker.bibliotheque.configuration.WebSecurityConfiguration;
import com.ibizabroker.bibliotheque.exceptions.ApiExceptionHandler;
import com.ibizabroker.bibliotheque.exceptions.ForbiddenException;
import com.ibizabroker.bibliotheque.service.JwtUserDetailsService;
import com.ibizabroker.bibliotheque.service.ReservationService;
import com.ibizabroker.bibliotheque.util.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ReservationController.class)
@Import({
        WebSecurityConfiguration.class,
        JwtAuthenticationEntryPoint.class,
        CorsConfiguration.class,
        ApiExceptionHandler.class,
        JwtUtil.class
})
class ReservationSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtUtil jwtUtil;

    @MockBean
    private ReservationService reservationService;

    @MockBean
    private JwtUserDetailsService jwtUserDetailsService;

    @BeforeEach
    void setUpJwt() {
        ReflectionTestUtils.setField(jwtUtil, "secretKey", "test_secret_for_reservation_security");
        ReflectionTestUtils.setField(jwtUtil, "tokenValidity", 3600);
    }

    @Test
    void getReservationsShouldReturn401WithoutToken() throws Exception {
        mockMvc.perform(get("/api/reservations"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void getReservationsShouldReturn200WithAdherentToken() throws Exception {
        String token = tokenFor("adherent1", "ROLE_ADHERENT");
        when(reservationService.getReservations(null, null)).thenReturn(Collections.emptyList());

        mockMvc.perform(get("/api/reservations")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void getReservationsShouldReturn403WhenAdherentRequestsAnotherAdherentReservations() throws Exception {
        String token = tokenFor("adherent1", "ROLE_ADHERENT");
        when(reservationService.getReservations(eq(null), eq(2)))
                .thenThrow(new ForbiddenException("Vous ne pouvez consulter que vos propres réservations."));

        mockMvc.perform(get("/api/reservations")
                        .param("adherentId", "2")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    private String tokenFor(String username, String role) {
        UserDetails userDetails = new User(
                username,
                "password",
                Collections.singletonList(new SimpleGrantedAuthority(role))
        );
        when(jwtUserDetailsService.loadUserByUsername(username)).thenReturn(userDetails);
        return jwtUtil.generateToken(userDetails);
    }
}
