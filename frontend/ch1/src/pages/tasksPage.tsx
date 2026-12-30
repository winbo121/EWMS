import { useEffect, useState } from "react"
import { NavLink } from "react-router"
import { getTasks } from "../api/workflowApi"
import PageHero from "../components/common/pageHero"
import StatusPill from "../components/common/statusPill"
import type { TaskItem } from "../types/workflow"

function TasksPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([])

  useEffect(() => {
    getTasks().then(setTasks)
  }, [])

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker="TASKS"
        title="업무"
        text="시작일, 마감일, 진행상황을 한눈에 보고 바로 이어서 작업하세요."
        image="/images/sticky.jpg"
      />
      <section className="card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>업무</th>
                <th>프로젝트</th>
                <th>담당자</th>
                <th>마감일</th>
                <th>진행률</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task.taskId}>
                  <td>
                    <NavLink to={`/tasks/${task.taskId}`} className="fw-bold">{task.title}</NavLink>
                  </td>
                  <td className="text-secondary">{task.projectName}</td>
                  <td>{task.assigneeName || "미배정"}</td>
                  <td>{task.dueDate}</td>
                  <td style={{ minWidth: 140 }}>
                    <div className="d-flex align-items-center gap-2">
                      <div className="progress flex-grow-1"><div className="progress-bar" style={{ width: `${task.progress}%` }} /></div>
                      <span className="small text-secondary">{task.progress}%</span>
                    </div>
                  </td>
                  <td><StatusPill status={task.status} delayed={task.delayed} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default TasksPage
