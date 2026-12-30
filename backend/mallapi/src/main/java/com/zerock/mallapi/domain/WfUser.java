package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_user")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WfUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    private Long deptId;
    private String loginId;
    private String userName;
    private String email;
    private String position;
    private String passwordHash;
    private String userStatus;
    private Boolean useYn;
}
