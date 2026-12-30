import { useEffect, useState } from "react"
import { NavLink } from "react-router"
import { getDashboard, statusLabel } from "../api/workflowApi"
import PageHero from "../components/common/pageHero"
import StatusPill from "../components/common/statusPill"
import type { DashboardData } from "../types/workflow"

function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    getDashboard().then(setData).catch(() => setError("대시보드를 불러오지 못했습니다."))
  }, [])

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!data) return <div className="card p-5 text-secondary">대시보드를 불러오는 중...</div>

  const cards = [
    { label: "프로젝트", value: data.projectCount, icon: "bi-kanban" },
    { label: "전체 업무", value: data.taskCount, icon: "bi-list-task" },
    { label: "내 업무", value: data.myTaskCount, icon: "bi-person-check" },
    { label: "지연 업무", value: data.delayedCount, icon: "bi-exclamation-triangle" },
    { label: "대기 승인", value: data.pendingApprovalCount, icon: "bi-clipboard-check" },
    { label: "읽지 않은 알림", value: data.unreadCount, icon: "bi-bell" },
  ]

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker="DASHBOARD"
        title={`안녕하세요, ${data.me.userName}님`}
        text="오늘의 프로젝트, 지연 업무, 승인 대기를 한눈에 확인하세요."
        image="/images/hero.jpg"
      />

      <section className="row g-3">
        {cards.map(card => (
          <div className="col-sm-6 col-xl-4" key={card.label}>
            <div className="card wf-stat-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-secondary mb-1">{card.label}</p>
                  <p className="display-6 fw-bold mb-0">{card.value}</p>
                </div>
                <span className="wf-stat-icon"><i className={`bi ${card.icon}`}></i></span>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="row g-3">
        <div className="col-xl-6">
          <div className="card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h4 fw-bold mb-0">내 업무</h2>
              <NavLink to="/tasks" className="fw-semibold">전체 보기</NavLink>
            </div>
            <div className="d-flex flex-column gap-3">
              {data.myTasks.length === 0 && <p className="text-secondary mb-0">배정된 업무가 없습니다.</p>}
              {data.myTasks.map(task => (
                <NavLink key={task.taskId} to={`/tasks/${task.taskId}`} className="wf-list-item">
                  <div className="d-flex align-items-center justify-content-between gap-3">
                    <p className="fw-bold mb-0">{task.title}</p>
                    <StatusPill status={task.status} delayed={task.delayed} />
                  </div>
                  <p className="small text-secondary mt-2 mb-2">{task.projectName} · 마감 {task.dueDate}</p>
                  <div className="progress"><div className="progress-bar" style={{ width: `${task.progress}%` }} /></div>
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        <div className="col-xl-6">
          <div className="card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h4 fw-bold mb-0">지연·승인 대기</h2>
              <NavLink to="/meetings" className="fw-semibold">회의 열기</NavLink>
            </div>
            <div className="d-flex flex-column gap-3">
              {data.delayedTasks.map(task => (
                <NavLink key={task.taskId} to={`/tasks/${task.taskId}`} className="wf-list-item delay">
                  <div className="d-flex align-items-center justify-content-between gap-3">
                    <p className="fw-bold mb-0">{task.title}</p>
                    <StatusPill status={task.status} delayed />
                  </div>
                  <p className="small text-secondary mt-2 mb-0">진행 {task.progress}% · 마감 {task.dueDate}</p>
                </NavLink>
              ))}
              {data.pendingApprovals.map(item => (
                <NavLink key={item.approvalId} to="/approvals" className="wf-list-item">
                  <p className="fw-bold mb-1">{item.taskTitle || item.title}</p>
                  <p className="small text-secondary mb-0">{statusLabel(item.status)} · {item.requesterName}</p>
                </NavLink>
              ))}
              {data.delayedTasks.length === 0 && data.pendingApprovals.length === 0 && (
                <p className="text-secondary mb-0">지연 업무와 대기 승인이 없습니다.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default DashboardPage
