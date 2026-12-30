package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Project;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, Long> {
}
