package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_user_role")
@IdClass(UserRoleId.class)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserRole {

    @Id
    private Long userId;

    @Id
    private Long roleId;

    private Long assignedBy;
    private LocalDateTime assignedAt;
}
