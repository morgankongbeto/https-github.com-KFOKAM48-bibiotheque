package com.ibizabroker.bibliotheque.service;

import com.ibizabroker.bibliotheque.dao.RoleRepository;
import com.ibizabroker.bibliotheque.dao.UsersRepository;
import com.ibizabroker.bibliotheque.dto.UserRequest;
import com.ibizabroker.bibliotheque.entity.Role;
import com.ibizabroker.bibliotheque.entity.Users;
import com.ibizabroker.bibliotheque.exceptions.BadRequestException;
import com.ibizabroker.bibliotheque.exceptions.BusinessException;
import com.ibizabroker.bibliotheque.exceptions.NotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class UsersService {

    @Autowired
    private UsersRepository usersRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public Users createUser(UserRequest request) {
        validateCreateRequest(request);

        if (usersRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Ce nom d'utilisateur existe déjà.");
        }

        if (usersRepository.existsByName(request.getName())) {
            throw new BusinessException("Ce nom existe déjà.");
        }

        Users user = new Users();
        user.setUsername(request.getUsername());
        user.setName(request.getName());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(resolveRoles(request.getRole()));

        return usersRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<Users> getAllUsers() {
        return usersRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Users getUserById(Integer id) {
        return usersRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Aucun utilisateur trouvé avec l'id " + id + "."));
    }

    @Transactional(readOnly = true)
    public Users getUserByUsername(String username) {
        return usersRepository.findByUsername(username)
                .orElseThrow(() -> new NotFoundException("Aucun utilisateur trouvé avec le username " + username + "."));
    }

    @Transactional
    public Users updateUser(Integer id, UserRequest request) {
        validateUpdateRequest(request);

        Users user = getUserById(id);

        if (request.getUsername() != null
                && usersRepository.existsByUsernameAndUserIdNot(request.getUsername(), id)) {
            throw new BusinessException("Ce nom d'utilisateur existe déjà.");
        }

        if (request.getName() != null && usersRepository.existsByNameAndUserIdNot(request.getName(), id)) {
            throw new BusinessException("Ce nom existe déjà.");
        }

        if (request.getUsername() != null) {
            user.setUsername(request.getUsername());
        }
        if (request.getName() != null) {
            user.setName(request.getName());
        }
        if (request.getRole() != null) {
            if (request.getRole().isEmpty()) {
                throw new BadRequestException("role ne peut pas être vide.");
            }
            user.setRole(resolveRoles(request.getRole()));
        }
        if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        return usersRepository.save(user);
    }

    @Transactional
    public Users updateMyProfile(String currentUsername, UserRequest request) {
        validateUpdateRequest(request);

        Users user = getUserByUsername(currentUsername);

        if (request.getUsername() != null
                && usersRepository.existsByUsernameAndUserIdNot(request.getUsername(), user.getUserId())) {
            throw new BusinessException("Ce nom d'utilisateur existe déjà.");
        }

        if (request.getName() != null && usersRepository.existsByNameAndUserIdNot(request.getName(), user.getUserId())) {
            throw new BusinessException("Ce nom existe déjà.");
        }

        if (request.getUsername() != null) {
            user.setUsername(request.getUsername());
        }
        if (request.getName() != null) {
            user.setName(request.getName());
        }
        if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        return usersRepository.save(user);
    }

    private void validateCreateRequest(UserRequest request) {
        if (request == null) {
            throw new BadRequestException("Les informations de l'utilisateur sont obligatoires.");
        }
        if (request.getUserId() != null) {
            throw new BadRequestException("Ne renseignez pas userId lors de la création.");
        }
        if (isBlank(request.getUsername())) {
            throw new BadRequestException("username est obligatoire.");
        }
        if (isBlank(request.getName())) {
            throw new BadRequestException("name est obligatoire.");
        }
        if (isBlank(request.getPassword())) {
            throw new BadRequestException("password est obligatoire.");
        }
        if (request.getRole() == null || request.getRole().isEmpty()) {
            throw new BadRequestException("role est obligatoire.");
        }
    }

    private void validateUpdateRequest(UserRequest request) {
        if (request == null) {
            throw new BadRequestException("Les informations de l'utilisateur sont obligatoires.");
        }
        if (request.getUserId() != null) {
            throw new BadRequestException("L'identifiant se met dans l'URL, pas dans le body.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private Set<Role> resolveRoles(Set<Role> requestedRoles) {
        Set<Role> roles = new HashSet<>();

        for (Role requestedRole : requestedRoles) {
            if (requestedRole == null) {
                throw new BadRequestException("role est invalide.");
            }

            Role role;
            if (requestedRole.getRoleId() != null) {
                role = roleRepository.findById(requestedRole.getRoleId())
                        .orElseThrow(() -> new NotFoundException("Aucun rôle trouvé avec l'id " + requestedRole.getRoleId() + "."));
            } else if (!isBlank(requestedRole.getRoleName())) {
                role = roleRepository.findByRoleName(requestedRole.getRoleName())
                        .orElseThrow(() -> new NotFoundException("Aucun rôle trouvé avec le nom " + requestedRole.getRoleName() + "."));
            } else {
                throw new BadRequestException("Chaque rôle doit avoir roleId ou roleName.");
            }

            roles.add(role);
        }

        return roles;
    }
}
