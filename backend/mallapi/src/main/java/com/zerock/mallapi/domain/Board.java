package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_board")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Board {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long boardId;

    private Long writerId;
    private String boardType;
    private String title;

    @Column(columnDefinition = "TEXT")
    private String content;

    private Boolean pinnedYn;
    private Integer viewCount;
    private LocalDateTime createdAt;
}
