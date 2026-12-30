package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Dept;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeptRepository extends JpaRepository<Dept, Long> {
}
