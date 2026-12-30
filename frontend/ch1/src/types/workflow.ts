export type WfUser = {
  userId: number
  deptId?: number
  loginId?: string
  userName: string
  email: string
  position?: string
  roles?: string[]
  unreadCount?: number
}

export type Project = {
  projectId: number
  projectCode: string
  projectName: string
  managerName?: string
  priority?: string
  status?: string
  startDate?: string
  endDate?: string
  description?: string
  memberCount?: number
  taskCount?: number
  members?: ProjectMember[]
  tasks?: TaskItem[]
}

export type ProjectMember = {
  memberId: number
  userId: number
  userName: string
  memberRole: string
}

export type TaskItem = {
  taskId: number
  projectId: number
  projectName?: string
  assigneeId?: number
  assigneeName?: string
  creatorName?: string
  title: string
  content?: string
  priority?: string
  status: string
  startDate?: string
  dueDate?: string
  progress: number
  delayed?: boolean
  history?: TaskHistory[]
  files?: TaskFile[]
  approval?: ApprovalItem
}

export type TaskHistory = {
  historyId: number
  changeType: string
  beforeValue?: string
  afterValue?: string
  changedAt?: string
  changedByName?: string
}

export type TaskFile = {
  fileId: number
  originalName: string
  storedPath: string
  fileSize?: number
}

export type ApprovalLine = {
  lineId: number
  approverId: number
  approverName?: string
  stepOrder: number
  approverRole: string
  lineStatus: string
  comment?: string
}

export type ApprovalItem = {
  approvalId: number
  taskId: number
  title: string
  status: string
  requestedAt?: string
  requesterName?: string
  taskTitle?: string
  lines: ApprovalLine[]
}

export type ScheduleItem = {
  scheduleId: number
  taskId?: number
  title: string
  startAt?: string
  endAt?: string
  ownerName?: string
  projectName?: string
}

export type NotificationItem = {
  notificationId: number
  notiType: string
  title: string
  message: string
  readYn: boolean
  createdAt?: string
  senderName?: string
}

export type MeetingItem = {
  meetingId: number
  projectId?: number
  taskId?: number
  title: string
  reason?: string
  meetingAt?: string
  status?: string
  hostName?: string
  customerName?: string
  projectName?: string
}

export type DashboardData = {
  me: WfUser
  projectCount: number
  taskCount: number
  myTaskCount: number
  delayedCount: number
  pendingApprovalCount: number
  unreadCount: number
  myTasks: TaskItem[]
  delayedTasks: TaskItem[]
  pendingApprovals: ApprovalItem[]
}
