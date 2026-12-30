package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_schedule_share")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScheduleShare {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long shareId;

    private Long scheduleId;
    private Long userId;
    private String permission;
}
