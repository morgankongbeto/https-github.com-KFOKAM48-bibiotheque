package com.ibizabroker.bibliotheque.dto;

import com.ibizabroker.bibliotheque.entity.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.Set;

@Data
public class UserRequest {

    @Schema(hidden = true)
    private Integer userId;
    private String username;
    private String name;
    private String password;
    private Set<Role> role;
}
