package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_schedule")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Schedule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long scheduleId;

    private Long ownerId;
    private Long projectId;
    private Long taskId;
    private String title;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private Integer alarmMin;
}
