package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_menu_role")
@IdClass(MenuRoleId.class)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MenuRole {

    @Id
    private Long menuId;

    @Id
    private Long roleId;

    private Boolean canRead;
    private Boolean canWrite;
}
