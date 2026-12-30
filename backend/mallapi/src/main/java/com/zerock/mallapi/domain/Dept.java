package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_dept")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Dept {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long deptId;

    private Long companyId;
    private Long parentDeptId;
    private Long managerId;
    private String deptCode;
    private String deptName;
    private Integer sortOrder;
    private Boolean useYn;
}
