package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findAllByOrderByStartAtAsc();
    Optional<Schedule> findByTaskId(Long taskId);
}
