package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.WfUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WfUserRepository extends JpaRepository<WfUser, Long> {
    Optional<WfUser> findByEmail(String email);
}
