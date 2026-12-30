package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "tb_task")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long taskId;

    private Long projectId;
    private Long assigneeId;
    private Long creatorId;
    private Long parentTaskId;
    private String title;
    private String priority;
    private String status;
    private LocalDate startDate;
    private LocalDate dueDate;
    private Integer progress;

    @Column(length = 4000)
    private String content;
}
