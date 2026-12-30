package com.zerock.mallapi.domain;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Embeddable
@Data
@ToString
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TodoFile {

    private String fileName;

    private int ord;
}
