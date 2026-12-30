import jwtAxios from "../util/jwtUtil"
import { API_SERVER_HOST } from "./apiHost"
import type {
  ApprovalItem,
  DashboardData,
  MeetingItem,
  NotificationItem,
  Project,
  ScheduleItem,
  TaskItem,
  WfUser,
} from "../types/workflow"

const host = API_SERVER_HOST

export const getMe = async () => (await jwtAxios.get<DashboardData["me"]>(`${host}/api/workflow/me`)).data
export const getDashboard = async () => (await jwtAxios.get<DashboardData>(`${host}/api/dashboard`)).data
export const getUsers = async () => (await jwtAxios.get<WfUser[]>(`${host}/api/users`)).data
export const getProjects = async () => (await jwtAxios.get<Project[]>(`${host}/api/projects`)).data
export const getProject = async (projectId: number) => (await jwtAxios.get<Project>(`${host}/api/projects/${projectId}`)).data
export const createProject = async (body: Record<string, unknown>) => (await jwtAxios.post<Project>(`${host}/api/projects`, body)).data
export const addProjectMember = async (projectId: number, body: Record<string, unknown>) =>
  (await jwtAxios.post<Project>(`${host}/api/projects/${projectId}/members`, body)).data

export const getTasks = async (projectId?: number) =>
  (await jwtAxios.get<TaskItem[]>(`${host}/api/tasks`, { params: projectId ? { projectId } : {} })).data
export const getTask = async (taskId: number) => (await jwtAxios.get<TaskItem>(`${host}/api/tasks/${taskId}`)).data
export const createTask = async (body: Record<string, unknown>) => (await jwtAxios.post<TaskItem>(`${host}/api/tasks`, body)).data
export const assignTask = async (taskId: number, body: Record<string, unknown>) =>
  (await jwtAxios.post<TaskItem>(`${host}/api/tasks/${taskId}/assign`, body)).data
export const updateTaskProgress = async (taskId: number, body: Record<string, unknown>) =>
  (await jwtAxios.post<TaskItem>(`${host}/api/tasks/${taskId}/progress`, body)).data
export const completeTask = async (taskId: number) => (await jwtAxios.post<TaskItem>(`${host}/api/tasks/${taskId}/complete`)).data
export const uploadTaskFiles = async (taskId: number, files: FileList) => {
  const form = new FormData()
  Array.from(files).forEach(file => form.append("files", file))
  return (await jwtAxios.post<TaskItem>(`${host}/api/tasks/${taskId}/files`, form)).data
}

export const getApprovals = async () => (await jwtAxios.get<ApprovalItem[]>(`${host}/api/approvals`)).data
export const approveApproval = async (approvalId: number, comment: string) =>
  (await jwtAxios.post<ApprovalItem>(`${host}/api/approvals/${approvalId}/approve`, { comment })).data
export const rejectApproval = async (approvalId: number, comment: string) =>
  (await jwtAxios.post<ApprovalItem>(`${host}/api/approvals/${approvalId}/reject`, { comment })).data

export const getSchedules = async () => (await jwtAxios.get<ScheduleItem[]>(`${host}/api/schedules`)).data
export const getNotifications = async () => (await jwtAxios.get<NotificationItem[]>(`${host}/api/notifications`)).data
export const readNotification = async (notificationId: number) =>
  (await jwtAxios.post<NotificationItem>(`${host}/api/notifications/${notificationId}/read`)).data
export const getMeetings = async () => (await jwtAxios.get<MeetingItem[]>(`${host}/api/meetings`)).data
export const createMeeting = async (body: Record<string, unknown>) =>
  (await jwtAxios.post<MeetingItem>(`${host}/api/meetings`, body)).data

export const getFileUrl = (fileName: string) => `${host}/api/files/view/${encodeURIComponent(fileName)}`

export const formatDateTime = (value?: string) => {
  if (!value) return "-"
  return value.replace("T", " ").slice(0, 16)
}

export const statusLabel = (status?: string) => {
  const map: Record<string, string> = {
    REGISTERED: "등록",
    ASSIGNED: "배정",
    IN_PROGRESS: "진행",
    TEST_WAIT: "테스트 대기",
    PM_WAIT: "PM 승인 대기",
    CUSTOMER_WAIT: "고객 승인 대기",
    DONE: "완료",
    REJECTED: "반려",
    ACTIVE: "진행 중",
    READY: "대기",
    WAIT: "예정",
    APPROVED: "승인",
    SCHEDULED: "예정",
  }
  return status ? (map[status] || status) : "-"
}
