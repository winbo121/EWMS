package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByProjectIdOrderByTaskIdDesc(Long projectId);
    List<Task> findByAssigneeIdOrderByDueDateAsc(Long assigneeId);
    List<Task> findAllByOrderByTaskIdDesc();
}
