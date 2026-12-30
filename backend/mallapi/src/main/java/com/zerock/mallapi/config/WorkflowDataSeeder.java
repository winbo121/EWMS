package com.zerock.mallapi.config;

import com.zerock.mallapi.domain.*;
import com.zerock.mallapi.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class WorkflowDataSeeder implements CommandLineRunner {

    private final CompanyRepository companyRepository;
    private final DeptRepository deptRepository;
    private final WfUserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final CommonCodeRepository codeRepository;
    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final TaskRepository taskRepository;
    private final ScheduleRepository scheduleRepository;
    private final NotificationRepository notificationRepository;
    private final MenuRepository menuRepository;
    private final MenuRoleRepository menuRoleRepository;
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (companyRepository.count() > 0) {
            return;
        }

        Company company = companyRepository.save(Company.builder()
                .companyName("워크플로 주식회사")
                .bizNo("123-45-67890")
                .ceoName("김대표")
                .phone("02-1234-5678")
                .address("서울시 강남구")
                .useYn(true)
                .build());

        Dept dept = deptRepository.save(Dept.builder()
                .companyId(company.getCompanyId())
                .deptCode("DEV")
                .deptName("개발팀")
                .sortOrder(1)
                .useYn(true)
                .build());

        Role adminRole = saveRole("ADMIN", "관리자", "조직과 시스템 관리");
        Role leadRole = saveRole("LEAD", "팀장", "업무 배정과 진행 관리");
        Role pmRole = saveRole("PM", "PM", "프로젝트 관리와 승인");
        Role devRole = saveRole("DEVELOPER", "개발자", "업무 수행");
        Role testerRole = saveRole("TESTER", "테스터", "테스트 후 1차 승인");
        Role customerRole = saveRole("CUSTOMER", "고객", "최종 승인");

        WfUser admin = saveUser(dept.getDeptId(), "admin", "관리자", "admin@workflow.com", "관리자", adminRole);
        WfUser lead = saveUser(dept.getDeptId(), "lead", "박팀장", "lead@workflow.com", "팀장", leadRole);
        WfUser pm = saveUser(dept.getDeptId(), "pm", "이피엠", "pm@workflow.com", "PM", pmRole);
        WfUser dev = saveUser(dept.getDeptId(), "dev", "김개발", "dev@workflow.com", "개발자", devRole);
        WfUser tester = saveUser(dept.getDeptId(), "tester", "최테스트", "tester@workflow.com", "테스터", testerRole);
        WfUser customer = saveUser(dept.getDeptId(), "customer", "정고객", "customer@workflow.com", "고객", customerRole);

        dept.setManagerId(lead.getUserId());

        saveCode("TASK_STATUS", "REGISTERED", "등록", 1);
        saveCode("TASK_STATUS", "ASSIGNED", "배정", 2);
        saveCode("TASK_STATUS", "IN_PROGRESS", "진행", 3);
        saveCode("TASK_STATUS", "TEST_WAIT", "테스트 대기", 4);
        saveCode("TASK_STATUS", "PM_WAIT", "PM 승인 대기", 5);
        saveCode("TASK_STATUS", "CUSTOMER_WAIT", "고객 승인 대기", 6);
        saveCode("TASK_STATUS", "DONE", "완료", 7);

        Project project = projectRepository.save(Project.builder()
                .deptId(dept.getDeptId())
                .managerId(pm.getUserId())
                .projectCode("WF-001")
                .projectName("고객 포털 고도화")
                .priority("HIGH")
                .status("ACTIVE")
                .startDate(LocalDate.now().minusDays(10))
                .endDate(LocalDate.now().plusDays(40))
                .description("프로젝트 인원 구성 후 업무 배정, 일정, 승인까지 진행하는 샘플 프로젝트입니다.")
                .build());

        addMember(project.getProjectId(), pm.getUserId(), "PM");
        addMember(project.getProjectId(), lead.getUserId(), "LEAD");
        addMember(project.getProjectId(), dev.getUserId(), "DEVELOPER");
        addMember(project.getProjectId(), tester.getUserId(), "TESTER");
        addMember(project.getProjectId(), customer.getUserId(), "CUSTOMER");
        addMember(project.getProjectId(), admin.getUserId(), "ADMIN");

        Task delayed = taskRepository.save(Task.builder()
                .projectId(project.getProjectId())
                .creatorId(pm.getUserId())
                .assigneeId(dev.getUserId())
                .title("로그인 화면 개선")
                .content("로그인 화면과 권한 안내를 정리합니다.")
                .priority("HIGH")
                .status("IN_PROGRESS")
                .startDate(LocalDate.now().minusDays(8))
                .dueDate(LocalDate.now().minusDays(1))
                .progress(35)
                .build());

        Task assigned = taskRepository.save(Task.builder()
                .projectId(project.getProjectId())
                .creatorId(lead.getUserId())
                .assigneeId(dev.getUserId())
                .title("업무 목록 API 연결")
                .content("프로젝트 업무 목록과 진행률을 화면에 연결합니다.")
                .priority("NORMAL")
                .status("ASSIGNED")
                .startDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(5))
                .progress(0)
                .build());

        saveSchedule(delayed, dev.getUserId());
        saveSchedule(assigned, dev.getUserId());

        notificationRepository.save(Notification.builder()
                .receiverId(dev.getUserId())
                .senderId(pm.getUserId())
                .notiType("ASSIGN")
                .title("업무가 배정되었습니다")
                .message("업무 목록 API 연결 / 시작일 " + assigned.getStartDate() + " / 마감일 " + assigned.getDueDate())
                .readYn(false)
                .createdAt(LocalDateTime.now())
                .build());

        saveMenu("대시보드", "/dashboard", 1, adminRole, pmRole, leadRole, devRole, testerRole, customerRole);
        saveMenu("프로젝트", "/projects", 2, adminRole, pmRole, leadRole, devRole, testerRole, customerRole);
        saveMenu("업무", "/tasks", 3, adminRole, pmRole, leadRole, devRole, testerRole, customerRole);
        saveMenu("승인", "/approvals", 4, adminRole, pmRole, testerRole, customerRole);
        saveMenu("일정", "/schedules", 5, adminRole, pmRole, leadRole, devRole, testerRole, customerRole);
        saveMenu("회의", "/meetings", 6, adminRole, pmRole, customerRole);
        saveMenu("알림", "/notifications", 7, adminRole, pmRole, leadRole, devRole, testerRole, customerRole);
    }

    private Role saveRole(String code, String name, String description) {
        return roleRepository.save(Role.builder()
                .roleCode(code)
                .roleName(name)
                .description(description)
                .useYn(true)
                .build());
    }

    private WfUser saveUser(Long deptId, String loginId, String name, String email, String position, Role role) {
        WfUser user = userRepository.save(WfUser.builder()
                .deptId(deptId)
                .loginId(loginId)
                .userName(name)
                .email(email)
                .position(position)
                .passwordHash(passwordEncoder.encode("1111"))
                .userStatus("ACTIVE")
                .useYn(true)
                .build());
        userRoleRepository.save(UserRole.builder()
                .userId(user.getUserId())
                .roleId(role.getRoleId())
                .assignedAt(LocalDateTime.now())
                .build());

        if (memberRepository.findById(email).isEmpty()) {
            Member member = Member.builder()
                    .email(email)
                    .pw(passwordEncoder.encode("1111"))
                    .nickName(name)
                    .social(false)
                    .build();
            member.addRole(MemberRole.USER);
            if ("ADMIN".equals(role.getRoleCode()) || "PM".equals(role.getRoleCode()) || "LEAD".equals(role.getRoleCode())) {
                member.addRole(MemberRole.MANAGER);
            }
            if ("ADMIN".equals(role.getRoleCode())) {
                member.addRole(MemberRole.ADMIN);
            }
            memberRepository.save(member);
        }
        return user;
    }

    private void saveCode(String group, String code, String name, int order) {
        codeRepository.save(CommonCode.builder()
                .groupCode(group)
                .code(code)
                .codeName(name)
                .sortOrder(order)
                .useYn(true)
                .build());
    }

    private void addMember(Long projectId, Long userId, String role) {
        projectMemberRepository.save(ProjectMember.builder()
                .projectId(projectId)
                .userId(userId)
                .memberRole(role)
                .joinedAt(LocalDateTime.now())
                .build());
    }

    private void saveSchedule(Task task, Long ownerId) {
        scheduleRepository.save(Schedule.builder()
                .ownerId(ownerId)
                .projectId(task.getProjectId())
                .taskId(task.getTaskId())
                .title(task.getTitle())
                .startAt(LocalDateTime.of(task.getStartDate(), LocalTime.of(9, 0)))
                .endAt(LocalDateTime.of(task.getDueDate(), LocalTime.of(18, 0)))
                .alarmMin(60)
                .build());
    }

    private void saveMenu(String name, String path, int order, Role... roles) {
        Menu menu = menuRepository.save(Menu.builder()
                .menuName(name)
                .menuPath(path)
                .sortOrder(order)
                .useYn(true)
                .build());
        for (Role role : roles) {
            menuRoleRepository.save(MenuRole.builder()
                    .menuId(menu.getMenuId())
                    .roleId(role.getRoleId())
                    .canRead(true)
                    .canWrite(true)
                    .build());
        }
    }
}
