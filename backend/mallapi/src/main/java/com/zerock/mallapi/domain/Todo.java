package com.zerock.mallapi.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "tbl_todo")
@Getter
@Setter
@ToString(exclude = "fileList")
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Todo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long tno;

    private String title;
    private String writer;
    private boolean complete;
    private LocalDate dueDate;

    @Column(length = 4000)
    private String content;

    @ElementCollection(fetch = FetchType.LAZY)
    @Builder.Default
    private List<TodoFile> fileList = new ArrayList<>();

    public void addFile(TodoFile file) {
        file.setOrd(fileList.size());
        fileList.add(file);
    }

    public void addFileString(String fileName) {
        addFile(TodoFile.builder().fileName(fileName).build());
    }

    public void clearFileList() {
        this.fileList.clear();
    }
}
