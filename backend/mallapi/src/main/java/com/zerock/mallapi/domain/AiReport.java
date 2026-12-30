package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "tb_ai_report")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long reportId;

    private Long userId;
    private Long projectId;
    private String reportType;
    private LocalDate periodStart;
    private LocalDate periodEnd;

    @Column(columnDefinition = "TEXT")
    private String summaryText;

    private LocalDateTime createdAt;
}
