package com.ibizabroker.bibliotheque.dao;

import com.ibizabroker.bibliotheque.entity.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsersRepository extends JpaRepository<Users, Integer> {
    Optional<Users> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByName(String name);

    boolean existsByUsernameAndUserIdNot(String username, Integer userId);

    boolean existsByNameAndUserIdNot(String name, Integer userId);
}
