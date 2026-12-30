import { useEffect, useState, type FormEvent } from "react"
import { NavLink, useParams } from "react-router"
import {
  assignTask,
  completeTask,
  getFileUrl,
  getTask,
  getUsers,
  statusLabel,
  updateTaskProgress,
  uploadTaskFiles,
} from "../api/workflowApi"
import PageHero from "../components/common/pageHero"
import StatusPill from "../components/common/statusPill"
import type { TaskItem, WfUser } from "../types/workflow"

function TaskDetailPage() {
  const { taskId } = useParams()
  const [task, setTask] = useState<TaskItem | null>(null)
  const [users, setUsers] = useState<WfUser[]>([])
  const [progress, setProgress] = useState(0)
  const [assigneeId, setAssigneeId] = useState("")
  const [message, setMessage] = useState("")

  const load = () => {
    if (!taskId) return
    getTask(Number(taskId)).then(data => {
      setTask(data)
      setProgress(data.progress)
      setAssigneeId(data.assigneeId ? String(data.assigneeId) : "")
    })
    getUsers().then(setUsers)
  }

  useEffect(() => { load() }, [taskId])

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault()
    if (!taskId) return
    await assignTask(Number(taskId), { assigneeId: Number(assigneeId) })
    setMessage("업무를 배정하고 일정과 알림을 등록했습니다.")
    load()
  }

  const handleProgress = async (e: FormEvent) => {
    e.preventDefault()
    if (!taskId) return
    await updateTaskProgress(Number(taskId), { progress })
    setMessage("진행상황을 저장했습니다.")
    load()
  }

  const handleComplete = async () => {
    if (!taskId) return
    await completeTask(Number(taskId))
    setMessage("개발 완료 후 테스터 승인 요청을 보냈습니다.")
    load()
  }

  const handleFiles = async (files: FileList | null) => {
    if (!taskId || !files?.length) return
    await uploadTaskFiles(Number(taskId), files)
    setMessage("첨부파일을 올렸습니다.")
    load()
  }

  if (!task) return <div className="card p-5 text-secondary">업무를 불러오는 중...</div>

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker={task.projectName || "TASK"}
        title={task.title}
        text={task.content || "업무 상세와 진행상황을 확인합니다."}
        image="/images/workspace.jpg"
        action={<StatusPill status={task.status} delayed={task.delayed} />}
      />
      <section className="card p-4">
        <div className="row g-2 small text-secondary">
          <div className="col-md-3">담당자 {task.assigneeName || "미배정"}</div>
          <div className="col-md-3">시작일 {task.startDate}</div>
          <div className="col-md-3">마감일 {task.dueDate}</div>
          <div className="col-md-3">진행률 {task.progress}%</div>
        </div>
        <div className="progress mt-3"><div className="progress-bar" style={{ width: `${task.progress}%` }} /></div>
        {message && <div className="alert alert-primary mt-3 mb-0 py-2">{message}</div>}
      </section>

      <section className="row g-3">
        <div className="col-xl-4">
          <form onSubmit={handleAssign} className="card p-4 h-100">
            <h2 className="h5 fw-bold">업무 배정</h2>
            <select className="form-select mt-3" value={assigneeId} onChange={e => setAssigneeId(e.target.value)} required>
              <option value="">개발자 선택</option>
              {users.map(user => <option key={user.userId} value={user.userId}>{user.userName} · {user.position}</option>)}
            </select>
            <button className="btn btn-primary mt-3 w-100">배정하고 알림 보내기</button>
          </form>
        </div>
        <div className="col-xl-4">
          <form onSubmit={handleProgress} className="card p-4 h-100">
            <h2 className="h5 fw-bold">진행상황</h2>
            <input className="form-range mt-3" type="range" min={0} max={100} value={progress} onChange={e => setProgress(Number(e.target.value))} />
            <p className="small text-secondary">{progress}%</p>
            <button className="btn btn-primary mt-2 w-100">진행률 저장</button>
          </form>
        </div>
        <div className="col-xl-4">
          <div className="card p-4 h-100">
            <h2 className="h5 fw-bold">개발 완료</h2>
            <p className="small text-secondary mt-3">개발이 끝나면 테스터 테스트와 승인 단계로 넘깁니다.</p>
            <button className="btn btn-primary w-100" onClick={handleComplete}>개발 완료 요청</button>
            {task.delayed && <NavLink to="/meetings" className="btn btn-outline-secondary w-100 mt-2">지연 회의 열기</NavLink>}
          </div>
        </div>
      </section>

      <section className="row g-3">
        <div className="col-xl-6">
          <div className="card p-4 h-100">
            <h2 className="h5 fw-bold">첨부파일</h2>
            <input className="form-control mt-3" type="file" multiple onChange={e => handleFiles(e.target.files)} />
            <div className="list-group mt-3">
              {task.files?.map(file => (
                <a key={file.fileId} href={getFileUrl(file.storedPath)} className="list-group-item list-group-item-action" target="_blank" rel="noreferrer">
                  <i className="bi bi-paperclip me-2"></i>{file.originalName}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="col-xl-6">
          <div className="card p-4 h-100">
            <h2 className="h5 fw-bold">승인 현황</h2>
            {!task.approval && <p className="text-secondary mt-3 mb-0">아직 승인 요청이 없습니다.</p>}
            {task.approval && (
              <div className="list-group mt-3">
                {task.approval.lines.map(line => (
                  <div key={line.lineId} className="list-group-item d-flex justify-content-between">
                    <span>{line.stepOrder}. {line.approverRole} · {line.approverName}</span>
                    <span className="fw-bold">{statusLabel(line.lineStatus)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="card p-4">
        <h2 className="h5 fw-bold">업무 이력</h2>
        <div className="list-group mt-3">
          {task.history?.map(item => (
            <div key={item.historyId} className="list-group-item">
              <p className="fw-bold mb-1">{item.changeType} · {item.changedByName}</p>
              <p className="small text-secondary mb-0">{item.beforeValue} → {item.afterValue}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default TaskDetailPage
