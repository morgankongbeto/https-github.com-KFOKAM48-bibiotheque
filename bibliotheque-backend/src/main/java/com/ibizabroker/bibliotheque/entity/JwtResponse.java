package com.ibizabroker.bibliotheque.entity;

import lombok.Data;

@Data
public class JwtResponse {

    private Users user;
    private String jwtToken;

    public JwtResponse(Users user, String jwtToken) {
        this.user = user;
        this.jwtToken = jwtToken;
    }
}
