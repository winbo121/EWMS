package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    List<Meeting> findAllByOrderByMeetingAtDesc();
}
