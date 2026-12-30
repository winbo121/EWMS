package com.zerock.mallapi.controller;

import com.zerock.mallapi.dto.PageRequestDTO;
import com.zerock.mallapi.dto.PageResponseDTO;
import com.zerock.mallapi.dto.TodoDTO;
import com.zerock.mallapi.service.TodoService;
import com.zerock.mallapi.util.CustomFileUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@Log4j2
@RequestMapping("/api/todo")
public class TodoController {

    private final TodoService todoService;
    private final CustomFileUtil customFileUtil;

    @GetMapping("/{tno:\\d+}")
    public TodoDTO get(@PathVariable(name = "tno") Long tno) {
        return todoService.get(tno);
    }

    @GetMapping("/list")
    public PageResponseDTO<TodoDTO> list(PageRequestDTO pageRequestDTO) {
        return todoService.list(pageRequestDTO);
    }

    @GetMapping("/view/{fileName}")
    public ResponseEntity<Resource> viewFile(@PathVariable("fileName") String fileName) throws IOException {
        return customFileUtil.getFile(fileName);
    }

    @PostMapping("/regist")
    public Map<String, String> register(TodoDTO todoDTO) throws IOException {
        List<MultipartFile> files = todoDTO.getFiles();
        List<String> uploadFileNames = customFileUtil.saveFiles(files);
        todoDTO.setUploadFileNames(uploadFileNames);

        Long tno = todoService.register(todoDTO);
        return Map.of("Result", "Success", "tno", String.valueOf(tno));
    }

    @PutMapping("/{tno}")
    public Map<String, String> update(@PathVariable(name = "tno") Long tno, TodoDTO todoDTO) throws IOException {
        todoDTO.setTno(tno);

        TodoDTO oldTodoDTO = todoService.get(tno);
        List<String> currentUploadFileNames = customFileUtil.saveFiles(todoDTO.getFiles());

        List<String> uploadedFileNames = todoDTO.getUploadFileNames();
        if (uploadedFileNames == null) {
            uploadedFileNames = new ArrayList<>();
        }
        if (currentUploadFileNames != null && !currentUploadFileNames.isEmpty()) {
            uploadedFileNames.addAll(currentUploadFileNames);
        }
        todoDTO.setUploadFileNames(uploadedFileNames);

        todoService.update(todoDTO);

        List<String> oldFileNames = oldTodoDTO.getUploadFileNames();
        if (oldFileNames != null && !oldFileNames.isEmpty()) {
            List<String> finalUploadedFileNames = uploadedFileNames;
            List<String> removeFiles = oldFileNames.stream()
                    .filter(fileName -> finalUploadedFileNames.indexOf(fileName) == -1)
                    .toList();
            customFileUtil.deleteFiles(removeFiles);
        }

        return Map.of("Result", "Update");
    }

    @DeleteMapping("/{tno}")
    public Map<String, String> delete(@PathVariable(name = "tno") Long tno) {
        TodoDTO oldTodoDTO = todoService.get(tno);
        customFileUtil.deleteFiles(oldTodoDTO.getUploadFileNames());
        todoService.delete(tno);
        return Map.of("Result", "Delete");
    }
}
