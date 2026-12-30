package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.ApprovalLine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApprovalLineRepository extends JpaRepository<ApprovalLine, Long> {
    List<ApprovalLine> findByApprovalIdOrderByStepOrderAsc(Long approvalId);
    List<ApprovalLine> findByApproverIdAndLineStatus(Long approverId, String lineStatus);
}
