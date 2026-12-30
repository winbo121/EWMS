package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "tb_project")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long projectId;

    private Long deptId;
    private Long managerId;
    private String projectCode;
    private String projectName;
    private String priority;
    private String status;
    private LocalDate startDate;
    private LocalDate endDate;

    @Column(length = 2000)
    private String description;
}
