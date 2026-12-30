package com.zerock.mallapi.service;

import com.zerock.mallapi.domain.Todo;
import com.zerock.mallapi.domain.TodoFile;
import com.zerock.mallapi.dto.PageRequestDTO;
import com.zerock.mallapi.dto.PageResponseDTO;
import com.zerock.mallapi.dto.TodoDTO;
import com.zerock.mallapi.repository.TodoRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
@Log4j2
public class TodoServiceImpl implements TodoService {

    private final TodoRepository todoRepository;

    private Todo dtoToEntity(TodoDTO todoDTO) {
        Todo todo = Todo.builder()
                .tno(todoDTO.getTno())
                .title(todoDTO.getTitle())
                .writer(todoDTO.getWriter())
                .complete(todoDTO.isComplete())
                .dueDate(todoDTO.getDueDate())
                .content(todoDTO.getContent())
                .build();

        List<String> uploadFileNames = todoDTO.getUploadFileNames();
        if (uploadFileNames != null) {
            uploadFileNames.forEach(todo::addFileString);
        }
        return todo;
    }

    private TodoDTO entityToDTO(Todo todo) {
        TodoDTO todoDTO = TodoDTO.builder()
                .tno(todo.getTno())
                .title(todo.getTitle())
                .writer(todo.getWriter())
                .complete(todo.isComplete())
                .dueDate(todo.getDueDate())
                .content(todo.getContent())
                .build();

        List<TodoFile> fileList = todo.getFileList();
        if (fileList != null && !fileList.isEmpty()) {
            todoDTO.setUploadFileNames(
                    fileList.stream().map(TodoFile::getFileName).collect(Collectors.toList())
            );
        } else {
            todoDTO.setUploadFileNames(new ArrayList<>());
        }
        return todoDTO;
    }

    @Override
    public Long register(TodoDTO todoDTO) {
        Todo todo = dtoToEntity(todoDTO);
        Todo savedTodo = todoRepository.save(todo);
        return savedTodo.getTno();
    }

    @Override
    public TodoDTO get(Long tno) {
        Todo todo = todoRepository.findById(tno).orElseThrow();
        return entityToDTO(todo);
    }

    @Override
    public PageResponseDTO<TodoDTO> list(PageRequestDTO pageRequestDTO) {
        Pageable pageable = PageRequest.of(pageRequestDTO.getPage() - 1, pageRequestDTO.getSize(), Sort.by("tno").descending());
        Page<Todo> result = todoRepository.findAll(pageable);

        List<TodoDTO> dtoList = result.getContent().stream()
                .map(this::entityToDTO)
                .collect(Collectors.toList());

        return PageResponseDTO.<TodoDTO>withAll()
                .dtoList(dtoList)
                .pageRequestDTO(pageRequestDTO)
                .totalCount(result.getTotalElements())
                .build();
    }

    @Override
    public void update(TodoDTO todoDTO) {
        Todo todo = todoRepository.findById(todoDTO.getTno()).orElseThrow();
        todo.setTitle(todoDTO.getTitle());
        todo.setWriter(todoDTO.getWriter());
        todo.setComplete(todoDTO.isComplete());
        todo.setDueDate(todoDTO.getDueDate());
        todo.setContent(todoDTO.getContent());
        todo.clearFileList();

        List<String> uploadFileNames = todoDTO.getUploadFileNames();
        if (uploadFileNames != null && !uploadFileNames.isEmpty()) {
            uploadFileNames.forEach(todo::addFileString);
        }

        todoRepository.save(todo);
    }

    @Override
    public void delete(Long tno) {
        todoRepository.deleteById(tno);
    }
}
