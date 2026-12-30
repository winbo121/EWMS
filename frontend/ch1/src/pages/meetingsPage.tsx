import { useEffect, useState, type FormEvent } from "react"
import { createMeeting, formatDateTime, getMeetings, getProjects, getTasks } from "../api/workflowApi"
import PageHero from "../components/common/pageHero"
import type { MeetingItem, Project, TaskItem } from "../types/workflow"

function MeetingsPage() {
  const [items, setItems] = useState<MeetingItem[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [form, setForm] = useState({ projectId: "", taskId: "", title: "진행 점검 회의", reason: "진행이 늦어지거나 데드라인에 못 미쳐 회의를 엽니다.", meetingAt: "" })

  const load = () => {
    getMeetings().then(setItems)
    getProjects().then(setProjects)
    getTasks().then(setTasks)
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    await createMeeting({
      projectId: Number(form.projectId),
      taskId: form.taskId ? Number(form.taskId) : null,
      title: form.title,
      reason: form.reason,
      meetingAt: form.meetingAt,
    })
    load()
  }

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker="MEETINGS"
        title="회의"
        text="진행이 늦어지면 고객과 PM이 모여 다음 한 걸음을 정합니다."
        image="/images/meeting.jpg"
      />

      <form onSubmit={handleSubmit} className="card p-4">
        <div className="row g-3">
          <div className="col-md-6">
            <select className="form-select" value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })} required>
              <option value="">프로젝트 선택</option>
              {projects.map(project => <option key={project.projectId} value={project.projectId}>{project.projectName}</option>)}
            </select>
          </div>
          <div className="col-md-6">
            <select className="form-select" value={form.taskId} onChange={e => setForm({ ...form, taskId: e.target.value })}>
              <option value="">관련 업무 선택</option>
              {tasks.filter(task => !form.projectId || String(task.projectId) === form.projectId).map(task => (
                <option key={task.taskId} value={task.taskId}>{task.title}</option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <input className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="col-md-6">
            <input className="form-control" type="datetime-local" value={form.meetingAt} onChange={e => setForm({ ...form, meetingAt: e.target.value })} required />
          </div>
          <div className="col-12">
            <textarea className="form-control" rows={3} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
          </div>
          <div className="col-12">
            <button className="btn btn-primary">회의 등록</button>
          </div>
        </div>
      </form>

      <section className="d-flex flex-column gap-3">
        {items.map(item => (
          <article key={item.meetingId} className="card p-4">
            <p className="fw-bold text-primary mb-1">{item.projectName}</p>
            <h2 className="h5 fw-bold">{item.title}</h2>
            <p className="text-secondary">{item.reason}</p>
            <p className="small text-secondary mb-0">PM {item.hostName} · 고객 {item.customerName} · {formatDateTime(item.meetingAt)}</p>
          </article>
        ))}
      </section>
    </div>
  )
}

export default MeetingsPage
