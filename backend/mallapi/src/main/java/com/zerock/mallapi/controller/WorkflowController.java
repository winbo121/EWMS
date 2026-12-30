package com.zerock.mallapi.controller;

import com.zerock.mallapi.service.WorkflowService;
import com.zerock.mallapi.util.CustomFileUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class WorkflowController {

    private final WorkflowService workflowService;
    private final CustomFileUtil customFileUtil;

    @GetMapping("/workflow/me")
    public Map<String, Object> me() {
        return workflowService.me();
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        return workflowService.dashboard();
    }

    @GetMapping("/org")
    public Map<String, Object> org() {
        return workflowService.org();
    }

    @GetMapping("/users")
    public List<Map<String, Object>> users() {
        return workflowService.users();
    }

    @GetMapping("/projects")
    public List<Map<String, Object>> projects() {
        return workflowService.projects();
    }

    @GetMapping("/projects/{projectId}")
    public Map<String, Object> project(@PathVariable Long projectId) {
        return workflowService.project(projectId);
    }

    @PostMapping("/projects")
    public Map<String, Object> createProject(@RequestBody Map<String, Object> body) {
        return workflowService.createProject(body);
    }

    @PostMapping("/projects/{projectId}/members")
    public Map<String, Object> addMember(@PathVariable Long projectId, @RequestBody Map<String, Object> body) {
        return workflowService.addMember(projectId, body);
    }

    @GetMapping("/tasks")
    public List<Map<String, Object>> tasks(@RequestParam(required = false) Long projectId) {
        return workflowService.tasks(projectId);
    }

    @GetMapping("/tasks/{taskId}")
    public Map<String, Object> task(@PathVariable Long taskId) {
        return workflowService.task(taskId);
    }

    @PostMapping("/tasks")
    public Map<String, Object> createTask(@RequestBody Map<String, Object> body) {
        return workflowService.createTask(body);
    }

    @PostMapping("/tasks/{taskId}/assign")
    public Map<String, Object> assign(@PathVariable Long taskId, @RequestBody Map<String, Object> body) {
        return workflowService.assignTask(taskId, body);
    }

    @PostMapping("/tasks/{taskId}/progress")
    public Map<String, Object> progress(@PathVariable Long taskId, @RequestBody Map<String, Object> body) {
        return workflowService.updateProgress(taskId, body);
    }

    @PostMapping("/tasks/{taskId}/complete")
    public Map<String, Object> complete(@PathVariable Long taskId) {
        return workflowService.completeTask(taskId);
    }

    @PostMapping("/tasks/{taskId}/files")
    public Map<String, Object> upload(@PathVariable Long taskId, @RequestParam("files") List<MultipartFile> files) throws IOException {
        return workflowService.uploadTaskFiles(taskId, files);
    }

    @GetMapping("/files/view/{fileName}")
    public ResponseEntity<Resource> viewFile(@PathVariable String fileName) throws IOException {
        return customFileUtil.getFile(fileName);
    }

    @GetMapping("/approvals")
    public List<Map<String, Object>> approvals() {
        return workflowService.approvals();
    }

    @PostMapping("/approvals/{approvalId}/approve")
    public Map<String, Object> approve(@PathVariable Long approvalId, @RequestBody(required = false) Map<String, Object> body) {
        return workflowService.approve(approvalId, body == null ? Map.of() : body);
    }

    @PostMapping("/approvals/{approvalId}/reject")
    public Map<String, Object> reject(@PathVariable Long approvalId, @RequestBody(required = false) Map<String, Object> body) {
        return workflowService.reject(approvalId, body == null ? Map.of() : body);
    }

    @GetMapping("/schedules")
    public List<Map<String, Object>> schedules() {
        return workflowService.schedules();
    }

    @GetMapping("/notifications")
    public List<Map<String, Object>> notifications() {
        return workflowService.notifications();
    }

    @PostMapping("/notifications/{notificationId}/read")
    public Map<String, Object> readNotification(@PathVariable Long notificationId) {
        return workflowService.readNotification(notificationId);
    }

    @GetMapping("/meetings")
    public List<Map<String, Object>> meetings() {
        return workflowService.meetings();
    }

    @PostMapping("/meetings")
    public Map<String, Object> createMeeting(@RequestBody Map<String, Object> body) {
        return workflowService.createMeeting(body);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handle(IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
}
