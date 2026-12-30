package com.zerock.mallapi.domain;

import lombok.*;

import java.io.Serializable;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class MenuRoleId implements Serializable {
    private Long menuId;
    private Long roleId;
}
