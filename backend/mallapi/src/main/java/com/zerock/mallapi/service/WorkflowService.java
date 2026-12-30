package com.zerock.mallapi.service;

import com.zerock.mallapi.domain.*;
import com.zerock.mallapi.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class WorkflowService {

    private final WfUserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final TaskRepository taskRepository;
    private final TaskHistoryRepository taskHistoryRepository;
    private final ScheduleRepository scheduleRepository;
    private final ScheduleShareRepository scheduleShareRepository;
    private final ApprovalRepository approvalRepository;
    private final ApprovalLineRepository approvalLineRepository;
    private final NotificationRepository notificationRepository;
    private final WfFileRepository fileRepository;
    private final MeetingRepository meetingRepository;
    private final CompanyRepository companyRepository;
    private final DeptRepository deptRepository;
    private final CommonCodeRepository codeRepository;
    private final com.zerock.mallapi.util.CustomFileUtil customFileUtil;

    public WfUser currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("업무 사용자 정보를 찾을 수 없습니다."));
    }

    public Map<String, Object> me() {
        WfUser user = currentUser();
        Map<String, Object> map = userMap(user);
        map.put("roles", roleCodes(user.getUserId()));
        map.put("unreadCount", notificationRepository.countByReceiverIdAndReadYn(user.getUserId(), false));
        return map;
    }

    public Map<String, Object> dashboard() {
        WfUser user = currentUser();
        List<Task> allTasks = taskRepository.findAllByOrderByTaskIdDesc();
        List<Task> myTasks = taskRepository.findByAssigneeIdOrderByDueDateAsc(user.getUserId());
        List<Task> delayed = allTasks.stream().filter(this::isDelayed).toList();

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("me", me());
        map.put("projectCount", projectRepository.count());
        map.put("taskCount", allTasks.size());
        map.put("myTaskCount", myTasks.size());
        map.put("delayedCount", delayed.size());
        map.put("pendingApprovalCount", pendingApprovals(user).size());
        map.put("unreadCount", notificationRepository.countByReceiverIdAndReadYn(user.getUserId(), false));
        map.put("myTasks", myTasks.stream().limit(6).map(this::taskMap).toList());
        map.put("delayedTasks", delayed.stream().limit(6).map(this::taskMap).toList());
        map.put("pendingApprovals", pendingApprovals(user));
        return map;
    }

    public List<Map<String, Object>> users() {
        return userRepository.findAll().stream().map(this::userMap).toList();
    }

    public List<Map<String, Object>> projects() {
        return projectRepository.findAll().stream()
                .sorted(Comparator.comparing(Project::getProjectId).reversed())
                .map(this::projectMap)
                .toList();
    }

    public Map<String, Object> project(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("프로젝트를 찾을 수 없습니다."));
        Map<String, Object> map = projectMap(project);
        map.put("members", projectMemberRepository.findByProjectId(projectId).stream().map(this::memberMap).toList());
        map.put("tasks", taskRepository.findByProjectIdOrderByTaskIdDesc(projectId).stream().map(this::taskMap).toList());
        return map;
    }

    public Map<String, Object> createProject(Map<String, Object> body) {
        WfUser user = currentUser();
        Project project = Project.builder()
                .deptId(asLong(body.get("deptId"), user.getDeptId()))
                .managerId(asLong(body.get("managerId"), user.getUserId()))
                .projectCode(asString(body.get("projectCode"), "PRJ-" + System.currentTimeMillis() % 100000))
                .projectName(asString(body.get("projectName"), "새 프로젝트"))
                .priority(asString(body.get("priority"), "NORMAL"))
                .status("ACTIVE")
                .startDate(asDate(body.get("startDate"), LocalDate.now()))
                .endDate(asDate(body.get("endDate"), LocalDate.now().plusMonths(2)))
                .description(asString(body.get("description"), ""))
                .build();
        projectRepository.save(project);

        addMemberInternal(project.getProjectId(), user.getUserId(), "PM");
        Object members = body.get("memberIds");
        if (members instanceof List<?> list) {
            for (Object item : list) {
                Long memberId = asLong(item, null);
                if (memberId != null && !memberId.equals(user.getUserId())) {
                    addMemberInternal(project.getProjectId(), memberId, asString(body.get("memberRole"), "DEVELOPER"));
                }
            }
        }
        return project(project.getProjectId());
    }

    public Map<String, Object> addMember(Long projectId, Map<String, Object> body) {
        Long userId = asLong(body.get("userId"), null);
        String role = asString(body.get("memberRole"), "DEVELOPER");
        addMemberInternal(projectId, userId, role);
        return project(projectId);
    }

    public List<Map<String, Object>> tasks(Long projectId) {
        List<Task> tasks = projectId == null
                ? taskRepository.findAllByOrderByTaskIdDesc()
                : taskRepository.findByProjectIdOrderByTaskIdDesc(projectId);
        return tasks.stream().map(this::taskMap).toList();
    }

    public Map<String, Object> task(Long taskId) {
        Task task = getTask(taskId);
        Map<String, Object> map = taskMap(task);
        map.put("history", taskHistoryRepository.findByTaskIdOrderByChangedAtDesc(taskId).stream().map(this::historyMap).toList());
        map.put("files", fileRepository.findByTaskId(taskId).stream().map(this::fileMap).toList());
        approvalRepository.findFirstByTaskIdAndStatusOrderByApprovalIdDesc(taskId, "IN_PROGRESS")
                .or(() -> approvalRepository.findAll().stream()
                        .filter(a -> taskId.equals(a.getTaskId()))
                        .max(Comparator.comparing(Approval::getApprovalId)))
                .ifPresent(approval -> map.put("approval", approvalMap(approval)));
        map.put("delayed", isDelayed(task));
        return map;
    }

    public Map<String, Object> createTask(Map<String, Object> body) {
        WfUser user = currentUser();
        Long projectId = asLong(body.get("projectId"), null);
        if (projectId == null) {
            throw new IllegalArgumentException("프로젝트를 선택하세요.");
        }
        Task task = Task.builder()
                .projectId(projectId)
                .creatorId(user.getUserId())
                .assigneeId(asLong(body.get("assigneeId"), null))
                .parentTaskId(asLong(body.get("parentTaskId"), null))
                .title(asString(body.get("title"), "새 업무"))
                .content(asString(body.get("content"), ""))
                .priority(asString(body.get("priority"), "NORMAL"))
                .status(body.get("assigneeId") == null ? "REGISTERED" : "ASSIGNED")
                .startDate(asDate(body.get("startDate"), LocalDate.now()))
                .dueDate(asDate(body.get("dueDate"), LocalDate.now().plusDays(7)))
                .progress(0)
                .build();
        taskRepository.save(task);
        writeHistory(task.getTaskId(), user.getUserId(), "CREATE", "", task.getTitle());

        if (task.getAssigneeId() != null) {
            afterAssign(task, user);
        }
        return task(task.getTaskId());
    }

    public Map<String, Object> assignTask(Long taskId, Map<String, Object> body) {
        WfUser user = currentUser();
        Task task = getTask(taskId);
        Long assigneeId = asLong(body.get("assigneeId"), null);
        if (assigneeId == null) {
            throw new IllegalArgumentException("담당 개발자를 선택하세요.");
        }
        String before = String.valueOf(task.getAssigneeId());
        task.setAssigneeId(assigneeId);
        if (body.get("startDate") != null) {
            task.setStartDate(asDate(body.get("startDate"), task.getStartDate()));
        }
        if (body.get("dueDate") != null) {
            task.setDueDate(asDate(body.get("dueDate"), task.getDueDate()));
        }
        task.setStatus("ASSIGNED");
        writeHistory(taskId, user.getUserId(), "ASSIGN", before, String.valueOf(assigneeId));
        afterAssign(task, user);
        return task(taskId);
    }

    public Map<String, Object> updateProgress(Long taskId, Map<String, Object> body) {
        WfUser user = currentUser();
        Task task = getTask(taskId);
        int progress = Math.max(0, Math.min(100, asInt(body.get("progress"), task.getProgress() == null ? 0 : task.getProgress())));
        String before = String.valueOf(task.getProgress());
        task.setProgress(progress);
        if (!List.of("TEST_WAIT", "PM_WAIT", "CUSTOMER_WAIT", "DONE").contains(task.getStatus())) {
            task.setStatus(progress >= 100 ? "IN_PROGRESS" : "IN_PROGRESS");
        }
        if (body.get("content") != null) {
            task.setContent(asString(body.get("content"), task.getContent()));
        }
        writeHistory(taskId, user.getUserId(), "PROGRESS", before, String.valueOf(progress));
        return task(taskId);
    }

    public Map<String, Object> completeTask(Long taskId) {
        WfUser user = currentUser();
        Task task = getTask(taskId);
        task.setProgress(100);
        task.setStatus("TEST_WAIT");
        writeHistory(taskId, user.getUserId(), "DEV_DONE", "IN_PROGRESS", "TEST_WAIT");

        Approval approval = Approval.builder()
                .requesterId(user.getUserId())
                .taskId(taskId)
                .projectId(task.getProjectId())
                .approvalType("TASK")
                .title(task.getTitle() + " 승인 요청")
                .status("IN_PROGRESS")
                .requestedAt(LocalDateTime.now())
                .build();
        approvalRepository.save(approval);

        Long testerId = findProjectRoleUser(task.getProjectId(), "TESTER");
        Long pmId = findProjectRoleUser(task.getProjectId(), "PM");
        Long customerId = findProjectRoleUser(task.getProjectId(), "CUSTOMER");
        saveLine(approval.getApprovalId(), testerId, 1, "TESTER");
        saveLine(approval.getApprovalId(), pmId, 2, "PM");
        saveLine(approval.getApprovalId(), customerId, 3, "CUSTOMER");

        notifyUser(testerId, user.getUserId(), "APPROVAL", "테스트 승인 요청", task.getTitle() + " 업무를 테스트한 뒤 승인해 주세요.");
        return task(taskId);
    }

    public Map<String, Object> uploadTaskFiles(Long taskId, List<MultipartFile> files) throws IOException {
        WfUser user = currentUser();
        getTask(taskId);
        List<String> saved = customFileUtil.saveFiles(files);
        for (int i = 0; i < saved.size(); i++) {
            MultipartFile origin = files.get(i);
            fileRepository.save(WfFile.builder()
                    .uploaderId(user.getUserId())
                    .taskId(taskId)
                    .originalName(origin.getOriginalFilename())
                    .storedPath(saved.get(i))
                    .fileSize(origin.getSize())
                    .build());
        }
        writeHistory(taskId, user.getUserId(), "FILE", "", String.join(",", saved));
        return task(taskId);
    }

    public List<Map<String, Object>> approvals() {
        WfUser user = currentUser();
        List<String> roles = roleCodes(user.getUserId());
        return approvalRepository.findAllByOrderByRequestedAtDesc().stream()
                .map(this::approvalMap)
                .filter(map -> {
                    if (roles.contains("ADMIN") || roles.contains("PM") || roles.contains("LEAD")) {
                        return true;
                    }
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> lines = (List<Map<String, Object>>) map.get("lines");
                    return lines.stream().anyMatch(line -> user.getUserId().equals(line.get("approverId")));
                })
                .toList();
    }

    public Map<String, Object> approve(Long approvalId, Map<String, Object> body) {
        return processApproval(approvalId, true, asString(body.get("comment"), "승인"));
    }

    public Map<String, Object> reject(Long approvalId, Map<String, Object> body) {
        return processApproval(approvalId, false, asString(body.get("comment"), "반려"));
    }

    public List<Map<String, Object>> schedules() {
        return scheduleRepository.findAllByOrderByStartAtAsc().stream().map(this::scheduleMap).toList();
    }

    public List<Map<String, Object>> notifications() {
        WfUser user = currentUser();
        return notificationRepository.findByReceiverIdOrderByCreatedAtDesc(user.getUserId())
                .stream().map(this::notificationMap).toList();
    }

    public Map<String, Object> readNotification(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("알림을 찾을 수 없습니다."));
        notification.setReadYn(true);
        return notificationMap(notification);
    }

    public List<Map<String, Object>> meetings() {
        return meetingRepository.findAllByOrderByMeetingAtDesc().stream().map(this::meetingMap).toList();
    }

    public Map<String, Object> createMeeting(Map<String, Object> body) {
        WfUser user = currentUser();
        Long projectId = asLong(body.get("projectId"), null);
        Long taskId = asLong(body.get("taskId"), null);
        Long customerId = asLong(body.get("customerId"), findProjectRoleUser(projectId, "CUSTOMER"));
        Meeting meeting = Meeting.builder()
                .projectId(projectId)
                .taskId(taskId)
                .hostId(user.getUserId())
                .customerId(customerId)
                .title(asString(body.get("title"), "진행 점검 회의"))
                .reason(asString(body.get("reason"), "업무 진행이 늦어지거나 데드라인에 못 미쳐 회의를 엽니다."))
                .meetingAt(asDateTime(body.get("meetingAt"), LocalDateTime.now().plusDays(1)))
                .status("SCHEDULED")
                .resultNote("")
                .build();
        meetingRepository.save(meeting);
        notifyUser(customerId, user.getUserId(), "MEETING", "회의 요청", meeting.getTitle());
        if (taskId != null) {
            Task task = getTask(taskId);
            notifyUser(task.getAssigneeId(), user.getUserId(), "MEETING", "회의 요청", meeting.getTitle());
        }
        return meetingMap(meeting);
    }

    public Map<String, Object> org() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("companies", companyRepository.findAll());
        map.put("depts", deptRepository.findAll());
        map.put("roles", roleRepository.findAll());
        map.put("codes", codeRepository.findAll());
        map.put("users", users());
        return map;
    }

    private Map<String, Object> processApproval(Long approvalId, boolean approved, String comment) {
        WfUser user = currentUser();
        Approval approval = approvalRepository.findById(approvalId)
                .orElseThrow(() -> new IllegalArgumentException("결재를 찾을 수 없습니다."));
        List<ApprovalLine> lines = approvalLineRepository.findByApprovalIdOrderByStepOrderAsc(approvalId);
        ApprovalLine current = lines.stream()
                .filter(line -> "WAIT".equals(line.getLineStatus()) || "READY".equals(line.getLineStatus()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("처리할 결재 단계가 없습니다."));

        if (!user.getUserId().equals(current.getApproverId()) && !roleCodes(user.getUserId()).contains("ADMIN")) {
            throw new IllegalArgumentException("현재 결재 차례가 아닙니다.");
        }

        current.setComment(comment);
        current.setProcessedAt(LocalDateTime.now());
        Task task = getTask(approval.getTaskId());

        if (!approved) {
            current.setLineStatus("REJECTED");
            approval.setStatus("REJECTED");
            task.setStatus("IN_PROGRESS");
            writeHistory(task.getTaskId(), user.getUserId(), "REJECT", current.getApproverRole(), comment);
            notifyUser(task.getAssigneeId(), user.getUserId(), "REJECT", "업무 반려", task.getTitle() + " 업무가 반려되었습니다.");
            return approvalMap(approval);
        }

        current.setLineStatus("APPROVED");
        writeHistory(task.getTaskId(), user.getUserId(), "APPROVE", current.getApproverRole(), comment);

        Optional<ApprovalLine> next = lines.stream()
                .filter(line -> line.getStepOrder() > current.getStepOrder())
                .findFirst();
        if (next.isPresent()) {
            next.get().setLineStatus("READY");
            if ("TESTER".equals(current.getApproverRole())) {
                task.setStatus("PM_WAIT");
            } else if ("PM".equals(current.getApproverRole())) {
                task.setStatus("CUSTOMER_WAIT");
            }
            notifyUser(next.get().getApproverId(), user.getUserId(), "APPROVAL", "다음 승인 요청", task.getTitle() + " 업무를 승인해 주세요.");
        } else {
            approval.setStatus("APPROVED");
            task.setStatus("DONE");
            notifyUser(task.getAssigneeId(), user.getUserId(), "DONE", "최종 승인 완료", task.getTitle() + " 업무가 최종 승인되었습니다.");
        }
        return approvalMap(approval);
    }

    private void afterAssign(Task task, WfUser sender) {
        scheduleRepository.findByTaskId(task.getTaskId()).ifPresent(scheduleRepository::delete);
        Schedule schedule = Schedule.builder()
                .ownerId(task.getAssigneeId())
                .projectId(task.getProjectId())
                .taskId(task.getTaskId())
                .title(task.getTitle())
                .startAt(LocalDateTime.of(task.getStartDate() == null ? LocalDate.now() : task.getStartDate(), LocalTime.of(9, 0)))
                .endAt(LocalDateTime.of(task.getDueDate() == null ? LocalDate.now().plusDays(7) : task.getDueDate(), LocalTime.of(18, 0)))
                .alarmMin(60)
                .build();
        scheduleRepository.save(schedule);
        scheduleShareRepository.save(ScheduleShare.builder()
                .scheduleId(schedule.getScheduleId())
                .userId(task.getAssigneeId())
                .permission("WRITE")
                .build());
        notifyUser(task.getAssigneeId(), sender.getUserId(), "ASSIGN", "업무가 배정되었습니다",
                task.getTitle() + " / 시작일 " + task.getStartDate() + " / 마감일 " + task.getDueDate());
    }

    private void addMemberInternal(Long projectId, Long userId, String role) {
        if (userId == null) {
            throw new IllegalArgumentException("프로젝트 인원을 선택하세요.");
        }
        projectMemberRepository.findByProjectIdAndUserId(projectId, userId).ifPresentOrElse(member -> {
            member.setMemberRole(role);
        }, () -> projectMemberRepository.save(ProjectMember.builder()
                .projectId(projectId)
                .userId(userId)
                .memberRole(role)
                .joinedAt(LocalDateTime.now())
                .build()));
    }

    private void saveLine(Long approvalId, Long approverId, int order, String role) {
        approvalLineRepository.save(ApprovalLine.builder()
                .approvalId(approvalId)
                .approverId(approverId)
                .stepOrder(order)
                .approverRole(role)
                .lineStatus(order == 1 ? "READY" : "WAIT")
                .build());
    }

    private Long findProjectRoleUser(Long projectId, String role) {
        return projectMemberRepository.findFirstByProjectIdAndMemberRole(projectId, role)
                .map(ProjectMember::getUserId)
                .orElseGet(() -> userRepository.findAll().stream()
                        .filter(user -> roleCodes(user.getUserId()).contains(role))
                        .map(WfUser::getUserId)
                        .findFirst()
                        .orElse(null));
    }

    private void notifyUser(Long receiverId, Long senderId, String type, String title, String message) {
        if (receiverId == null) {
            return;
        }
        notificationRepository.save(Notification.builder()
                .receiverId(receiverId)
                .senderId(senderId)
                .notiType(type)
                .title(title)
                .message(message)
                .readYn(false)
                .createdAt(LocalDateTime.now())
                .build());
    }

    private void writeHistory(Long taskId, Long userId, String type, String before, String after) {
        taskHistoryRepository.save(TaskHistory.builder()
                .taskId(taskId)
                .changedBy(userId)
                .changeType(type)
                .beforeValue(before)
                .afterValue(after)
                .changedAt(LocalDateTime.now())
                .build());
    }

    private List<Map<String, Object>> pendingApprovals(WfUser user) {
        return approvalRepository.findAllByOrderByRequestedAtDesc().stream()
                .map(this::approvalMap)
                .filter(map -> "IN_PROGRESS".equals(map.get("status")))
                .filter(map -> {
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> lines = (List<Map<String, Object>>) map.get("lines");
                    return lines.stream().anyMatch(line ->
                            user.getUserId().equals(line.get("approverId")) && "READY".equals(line.get("lineStatus")));
                })
                .toList();
    }

    private boolean isDelayed(Task task) {
        if (task.getDueDate() == null || "DONE".equals(task.getStatus())) {
            return false;
        }
        if (task.getDueDate().isBefore(LocalDate.now())) {
            return true;
        }
        int progress = task.getProgress() == null ? 0 : task.getProgress();
        return task.getStartDate() != null
                && !task.getStartDate().isAfter(LocalDate.now())
                && progress < 40
                && task.getDueDate().minusDays(2).isBefore(LocalDate.now().plusDays(1));
    }

    private Task getTask(Long taskId) {
        return taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("업무를 찾을 수 없습니다."));
    }

    private List<String> roleCodes(Long userId) {
        return userRoleRepository.findByUserId(userId).stream()
                .map(UserRole::getRoleId)
                .map(roleId -> roleRepository.findById(roleId).map(Role::getRoleCode).orElse(null))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    private Map<String, Object> userMap(WfUser user) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("userId", user.getUserId());
        map.put("deptId", user.getDeptId());
        map.put("loginId", user.getLoginId());
        map.put("userName", user.getUserName());
        map.put("email", user.getEmail());
        map.put("position", user.getPosition());
        map.put("userStatus", user.getUserStatus());
        map.put("roles", roleCodes(user.getUserId()));
        return map;
    }

    private Map<String, Object> projectMap(Project project) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("projectId", project.getProjectId());
        map.put("deptId", project.getDeptId());
        map.put("managerId", project.getManagerId());
        map.put("managerName", userName(project.getManagerId()));
        map.put("projectCode", project.getProjectCode());
        map.put("projectName", project.getProjectName());
        map.put("priority", project.getPriority());
        map.put("status", project.getStatus());
        map.put("startDate", project.getStartDate());
        map.put("endDate", project.getEndDate());
        map.put("description", project.getDescription());
        map.put("memberCount", projectMemberRepository.findByProjectId(project.getProjectId()).size());
        map.put("taskCount", taskRepository.findByProjectIdOrderByTaskIdDesc(project.getProjectId()).size());
        return map;
    }

    private Map<String, Object> memberMap(ProjectMember member) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("memberId", member.getMemberId());
        map.put("projectId", member.getProjectId());
        map.put("userId", member.getUserId());
        map.put("userName", userName(member.getUserId()));
        map.put("memberRole", member.getMemberRole());
        map.put("joinedAt", member.getJoinedAt());
        return map;
    }

    private Map<String, Object> taskMap(Task task) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("taskId", task.getTaskId());
        map.put("projectId", task.getProjectId());
        map.put("projectName", projectRepository.findById(task.getProjectId()).map(Project::getProjectName).orElse(""));
        map.put("assigneeId", task.getAssigneeId());
        map.put("assigneeName", userName(task.getAssigneeId()));
        map.put("creatorId", task.getCreatorId());
        map.put("creatorName", userName(task.getCreatorId()));
        map.put("title", task.getTitle());
        map.put("content", task.getContent());
        map.put("priority", task.getPriority());
        map.put("status", task.getStatus());
        map.put("startDate", task.getStartDate());
        map.put("dueDate", task.getDueDate());
        map.put("progress", task.getProgress() == null ? 0 : task.getProgress());
        map.put("delayed", isDelayed(task));
        return map;
    }

    private Map<String, Object> historyMap(TaskHistory history) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("historyId", history.getHistoryId());
        map.put("changeType", history.getChangeType());
        map.put("beforeValue", history.getBeforeValue());
        map.put("afterValue", history.getAfterValue());
        map.put("changedAt", history.getChangedAt());
        map.put("changedByName", userName(history.getChangedBy()));
        return map;
    }

    private Map<String, Object> fileMap(WfFile file) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("fileId", file.getFileId());
        map.put("originalName", file.getOriginalName());
        map.put("storedPath", file.getStoredPath());
        map.put("fileSize", file.getFileSize());
        return map;
    }

    private Map<String, Object> approvalMap(Approval approval) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("approvalId", approval.getApprovalId());
        map.put("taskId", approval.getTaskId());
        map.put("projectId", approval.getProjectId());
        map.put("title", approval.getTitle());
        map.put("status", approval.getStatus());
        map.put("requestedAt", approval.getRequestedAt());
        map.put("requesterName", userName(approval.getRequesterId()));
        map.put("taskTitle", taskRepository.findById(approval.getTaskId()).map(Task::getTitle).orElse(""));
        map.put("lines", approvalLineRepository.findByApprovalIdOrderByStepOrderAsc(approval.getApprovalId())
                .stream().map(this::lineMap).toList());
        return map;
    }

    private Map<String, Object> lineMap(ApprovalLine line) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("lineId", line.getLineId());
        map.put("approverId", line.getApproverId());
        map.put("approverName", userName(line.getApproverId()));
        map.put("stepOrder", line.getStepOrder());
        map.put("approverRole", line.getApproverRole());
        map.put("lineStatus", line.getLineStatus());
        map.put("comment", line.getComment());
        map.put("processedAt", line.getProcessedAt());
        return map;
    }

    private Map<String, Object> scheduleMap(Schedule schedule) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("scheduleId", schedule.getScheduleId());
        map.put("projectId", schedule.getProjectId());
        map.put("taskId", schedule.getTaskId());
        map.put("title", schedule.getTitle());
        map.put("startAt", schedule.getStartAt());
        map.put("endAt", schedule.getEndAt());
        map.put("ownerName", userName(schedule.getOwnerId()));
        map.put("projectName", schedule.getProjectId() == null ? "" :
                projectRepository.findById(schedule.getProjectId()).map(Project::getProjectName).orElse(""));
        return map;
    }

    private Map<String, Object> notificationMap(Notification notification) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("notificationId", notification.getNotificationId());
        map.put("notiType", notification.getNotiType());
        map.put("title", notification.getTitle());
        map.put("message", notification.getMessage());
        map.put("readYn", notification.getReadYn());
        map.put("createdAt", notification.getCreatedAt());
        map.put("senderName", userName(notification.getSenderId()));
        return map;
    }

    private Map<String, Object> meetingMap(Meeting meeting) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("meetingId", meeting.getMeetingId());
        map.put("projectId", meeting.getProjectId());
        map.put("taskId", meeting.getTaskId());
        map.put("title", meeting.getTitle());
        map.put("reason", meeting.getReason());
        map.put("meetingAt", meeting.getMeetingAt());
        map.put("status", meeting.getStatus());
        map.put("resultNote", meeting.getResultNote());
        map.put("hostName", userName(meeting.getHostId()));
        map.put("customerName", userName(meeting.getCustomerId()));
        map.put("projectName", meeting.getProjectId() == null ? "" :
                projectRepository.findById(meeting.getProjectId()).map(Project::getProjectName).orElse(""));
        return map;
    }

    private String userName(Long userId) {
        if (userId == null) {
            return "";
        }
        return userRepository.findById(userId).map(WfUser::getUserName).orElse("");
    }

    private String asString(Object value, String fallback) {
        return value == null || String.valueOf(value).isBlank() ? fallback : String.valueOf(value);
    }

    private Long asLong(Object value, Long fallback) {
        if (value == null || String.valueOf(value).isBlank()) {
            return fallback;
        }
        return Long.valueOf(String.valueOf(value));
    }

    private int asInt(Object value, int fallback) {
        if (value == null || String.valueOf(value).isBlank()) {
            return fallback;
        }
        return Integer.parseInt(String.valueOf(value));
    }

    private LocalDate asDate(Object value, LocalDate fallback) {
        if (value == null || String.valueOf(value).isBlank()) {
            return fallback;
        }
        return LocalDate.parse(String.valueOf(value).substring(0, 10));
    }

    private LocalDateTime asDateTime(Object value, LocalDateTime fallback) {
        if (value == null || String.valueOf(value).isBlank()) {
            return fallback;
        }
        String text = String.valueOf(value).replace(" ", "T");
        if (text.length() == 16) {
            text = text + ":00";
        }
        return LocalDateTime.parse(text);
    }
}
