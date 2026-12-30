package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_file")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WfFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long fileId;

    private Long uploaderId;
    private Long taskId;
    private Long boardId;
    private Long approvalId;
    private String originalName;
    private String storedPath;
    private Long fileSize;
}
