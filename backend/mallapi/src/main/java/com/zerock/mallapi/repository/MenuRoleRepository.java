package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.MenuRole;
import com.zerock.mallapi.domain.MenuRoleId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuRoleRepository extends JpaRepository<MenuRole, MenuRoleId> {
}
