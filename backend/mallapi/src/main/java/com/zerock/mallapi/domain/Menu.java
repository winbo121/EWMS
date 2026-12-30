package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_menu")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Menu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long menuId;

    private Long parentMenuId;
    private String menuName;
    private String menuPath;
    private Integer sortOrder;
    private Boolean useYn;
}
