package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_approval_line")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApprovalLine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long lineId;

    private Long approvalId;
    private Long approverId;
    private Integer stepOrder;
    private String approverRole;
    private String lineStatus;
    private String comment;
    private LocalDateTime processedAt;
}
