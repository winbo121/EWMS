package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_notification")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long notificationId;

    private Long receiverId;
    private Long senderId;
    private String notiType;
    private String title;

    @Column(length = 1000)
    private String message;

    private Boolean readYn;
    private LocalDateTime createdAt;
}
