package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_approval")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Approval {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long approvalId;

    private Long requesterId;
    private Long taskId;
    private Long projectId;
    private String approvalType;
    private String title;
    private String status;
    private LocalDateTime requestedAt;
}
