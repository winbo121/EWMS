import { useEffect, useState, type FormEvent } from "react"
import { NavLink } from "react-router"
import { createProject, getProjects, getUsers } from "../api/workflowApi"
import PageHero from "../components/common/pageHero"
import StatusPill from "../components/common/statusPill"
import type { Project, WfUser } from "../types/workflow"

const covers = ["/images/collab.jpg", "/images/group.jpg", "/images/table.jpg", "/images/workspace.jpg"]

function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [users, setUsers] = useState<WfUser[]>([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    projectName: "",
    projectCode: "",
    startDate: "",
    endDate: "",
    description: "",
    memberIds: [] as number[],
  })

  const load = () => {
    getProjects().then(setProjects)
    getUsers().then(setUsers)
  }

  useEffect(() => { load() }, [])

  const toggleMember = (userId: number) => {
    setForm(prev => ({
      ...prev,
      memberIds: prev.memberIds.includes(userId)
        ? prev.memberIds.filter(id => id !== userId)
        : [...prev.memberIds, userId],
    }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    await createProject(form)
    setOpen(false)
    setForm({ projectName: "", projectCode: "", startDate: "", endDate: "", description: "", memberIds: [] })
    load()
  }

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker="PROJECTS"
        title="프로젝트"
        text="팀이 모이면 일이 시작됩니다. 인원을 넣고 업무를 나눠 보세요."
        image="/images/collab.jpg"
        action={<button className="btn btn-light" onClick={() => setOpen(v => !v)}><i className="bi bi-plus-lg me-1"></i>프로젝트 만들기</button>}
      />

      {open && (
        <form onSubmit={handleSubmit} className="card p-4">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold">프로젝트명</label>
              <input className="form-control" value={form.projectName} onChange={e => setForm({ ...form, projectName: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">프로젝트 코드</label>
              <input className="form-control" value={form.projectCode} onChange={e => setForm({ ...form, projectCode: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">시작일</label>
              <input className="form-control" type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">종료일</label>
              <input className="form-control" type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold">설명</label>
              <textarea className="form-control" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="col-12">
              <p className="form-label fw-semibold">프로젝트 인원</p>
              <div className="d-flex flex-wrap gap-2">
                {users.map(user => (
                  <button
                    type="button"
                    key={user.userId}
                    onClick={() => toggleMember(user.userId)}
                    className={`btn btn-sm ${form.memberIds.includes(user.userId) ? "btn-primary" : "btn-outline-secondary"}`}
                  >
                    {user.userName} · {user.position}
                  </button>
                ))}
              </div>
            </div>
            <div className="col-12">
              <button className="btn btn-primary">저장</button>
            </div>
          </div>
        </form>
      )}

      <section className="row g-3">
        {projects.map((project, index) => (
          <div className="col-md-6" key={project.projectId}>
            <NavLink to={`/projects/${project.projectId}`} className="card overflow-hidden h-100 text-reset">
              <div className="wf-project-cover" style={{ backgroundImage: `url(${covers[index % covers.length]})` }}></div>
              <div className="p-4">
                <div className="d-flex align-items-center justify-content-between gap-3">
                  <p className="fw-bold text-primary mb-0">{project.projectCode}</p>
                  <StatusPill status={project.status} />
                </div>
                <h2 className="h4 fw-bold mt-3">{project.projectName}</h2>
                <p className="text-secondary">{project.description}</p>
                <p className="small text-secondary mb-1">PM {project.managerName} · 인원 {project.memberCount} · 업무 {project.taskCount}</p>
                <p className="small text-secondary mb-0">{project.startDate} ~ {project.endDate}</p>
              </div>
            </NavLink>
          </div>
        ))}
      </section>
    </div>
  )
}

export default ProjectsPage
