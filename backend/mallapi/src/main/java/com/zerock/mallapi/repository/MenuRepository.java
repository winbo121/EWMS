package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Menu;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuRepository extends JpaRepository<Menu, Long> {
}
