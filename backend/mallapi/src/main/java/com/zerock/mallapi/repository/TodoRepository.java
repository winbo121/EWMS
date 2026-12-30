package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Todo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TodoRepository extends JpaRepository<Todo, Long> {

    Page<Todo> findByTitleContaining(String title, Pageable pageable);

    @Override
    @EntityGraph(attributePaths = "fileList")
    Optional<Todo> findById(Long tno);

    @Override
    @EntityGraph(attributePaths = "fileList")
    Page<Todo> findAll(Pageable pageable);
}
