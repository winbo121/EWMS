package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Approval;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApprovalRepository extends JpaRepository<Approval, Long> {
    List<Approval> findAllByOrderByRequestedAtDesc();
    Optional<Approval> findFirstByTaskIdAndStatusOrderByApprovalIdDesc(Long taskId, String status);
}
