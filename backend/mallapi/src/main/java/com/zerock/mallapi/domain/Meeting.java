package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_meeting")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long meetingId;

    private Long projectId;
    private Long taskId;
    private Long hostId;
    private Long customerId;
    private String title;
    private String reason;
    private LocalDateTime meetingAt;
    private String status;

    @Column(length = 2000)
    private String resultNote;
}
