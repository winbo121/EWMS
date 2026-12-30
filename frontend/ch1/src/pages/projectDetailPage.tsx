import { useEffect, useState, type FormEvent } from "react"
import { NavLink, useParams } from "react-router"
import { addProjectMember, createTask, getProject, getUsers } from "../api/workflowApi"
import PageHero from "../components/common/pageHero"
import StatusPill from "../components/common/statusPill"
import type { Project, WfUser } from "../types/workflow"

function ProjectDetailPage() {
  const { projectId } = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [users, setUsers] = useState<WfUser[]>([])
  const [memberForm, setMemberForm] = useState({ userId: "", memberRole: "DEVELOPER" })
  const [taskForm, setTaskForm] = useState({ title: "", content: "", assigneeId: "", startDate: "", dueDate: "" })

  const load = () => {
    if (!projectId) return
    getProject(Number(projectId)).then(setProject)
    getUsers().then(setUsers)
  }

  useEffect(() => { load() }, [projectId])

  const handleMember = async (e: FormEvent) => {
    e.preventDefault()
    if (!projectId) return
    await addProjectMember(Number(projectId), { userId: Number(memberForm.userId), memberRole: memberForm.memberRole })
    load()
  }

  const handleTask = async (e: FormEvent) => {
    e.preventDefault()
    if (!projectId) return
    await createTask({
      projectId: Number(projectId),
      title: taskForm.title,
      content: taskForm.content,
      assigneeId: taskForm.assigneeId ? Number(taskForm.assigneeId) : null,
      startDate: taskForm.startDate,
      dueDate: taskForm.dueDate,
    })
    setTaskForm({ title: "", content: "", assigneeId: "", startDate: "", dueDate: "" })
    load()
  }

  if (!project) return <div className="card p-5 text-secondary">프로젝트를 불러오는 중...</div>

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker={project.projectCode || "PROJECT"}
        title={project.projectName}
        text={`${project.description || ""} · PM ${project.managerName} · ${project.startDate} ~ ${project.endDate}`}
        image="/images/group.jpg"
      />

      <section className="row g-3">
        <div className="col-xl-5">
          <div className="card p-4 h-100">
            <h2 className="h4 fw-bold">프로젝트 인원</h2>
            <div className="list-group list-group-flush mt-3">
              {project.members?.map(member => (
                <div key={member.memberId} className="list-group-item d-flex justify-content-between px-0">
                  <span className="fw-semibold">{member.userName}</span>
                  <span className="badge text-bg-light border">{member.memberRole}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleMember} className="d-grid gap-2 mt-3">
              <select className="form-select" value={memberForm.userId} onChange={e => setMemberForm({ ...memberForm, userId: e.target.value })} required>
                <option value="">인원 선택</option>
                {users.map(user => <option key={user.userId} value={user.userId}>{user.userName} · {user.position}</option>)}
              </select>
              <select className="form-select" value={memberForm.memberRole} onChange={e => setMemberForm({ ...memberForm, memberRole: e.target.value })}>
                <option value="PM">PM</option>
                <option value="LEAD">팀장</option>
                <option value="DEVELOPER">개발자</option>
                <option value="TESTER">테스터</option>
                <option value="CUSTOMER">고객</option>
              </select>
              <button className="btn btn-primary">인원 추가</button>
            </form>
          </div>
        </div>

        <div className="col-xl-7">
          <div className="card p-4 h-100">
            <h2 className="h4 fw-bold">업무 등록</h2>
            <form onSubmit={handleTask} className="d-grid gap-2 mt-3">
              <input className="form-control" placeholder="업무 제목" value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} required />
              <textarea className="form-control" rows={3} placeholder="업무 내용" value={taskForm.content} onChange={e => setTaskForm({ ...taskForm, content: e.target.value })} />
              <select className="form-select" value={taskForm.assigneeId} onChange={e => setTaskForm({ ...taskForm, assigneeId: e.target.value })}>
                <option value="">담당 개발자 선택</option>
                {project.members?.filter(member => member.memberRole === "DEVELOPER").map(member => (
                  <option key={member.memberId} value={member.userId}>{member.userName}</option>
                ))}
              </select>
              <div className="row g-2">
                <div className="col-md-6"><input className="form-control" type="date" value={taskForm.startDate} onChange={e => setTaskForm({ ...taskForm, startDate: e.target.value })} /></div>
                <div className="col-md-6"><input className="form-control" type="date" value={taskForm.dueDate} onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} /></div>
              </div>
              <button className="btn btn-primary">업무 등록</button>
            </form>
          </div>
        </div>
      </section>

      <section className="card p-4">
        <h2 className="h4 fw-bold">프로젝트 업무</h2>
        <div className="d-flex flex-column gap-3 mt-3">
          {project.tasks?.map(task => (
            <NavLink key={task.taskId} to={`/tasks/${task.taskId}`} className="wf-list-item">
              <div className="d-flex align-items-center justify-content-between gap-3">
                <p className="fw-bold mb-0">{task.title}</p>
                <StatusPill status={task.status} delayed={task.delayed} />
              </div>
              <p className="small text-secondary mt-2 mb-0">{task.assigneeName || "미배정"} · {task.startDate} ~ {task.dueDate} · {task.progress}%</p>
            </NavLink>
          ))}
        </div>
      </section>
    </div>
  )
}

export default ProjectDetailPage
