package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.WfFile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WfFileRepository extends JpaRepository<WfFile, Long> {
    List<WfFile> findByTaskId(Long taskId);
}
