import { useEffect, useState } from "react"
import { NavLink } from "react-router"
import { formatDateTime, getSchedules } from "../api/workflowApi"
import PageHero from "../components/common/pageHero"
import type { ScheduleItem } from "../types/workflow"

function SchedulesPage() {
  const [items, setItems] = useState<ScheduleItem[]>([])

  useEffect(() => {
    getSchedules().then(setItems)
  }, [])

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker="SCHEDULE"
        title="일정"
        text="업무의 시작일과 마감일이 캘린더처럼 이어집니다."
        image="/images/planner.jpg"
      />
      <section className="d-flex flex-column gap-3">
        {items.map(item => (
          <NavLink key={item.scheduleId} to={item.taskId ? `/tasks/${item.taskId}` : "/tasks"} className="card p-4 text-reset">
            <div className="d-flex gap-3">
              <span className="wf-stat-icon flex-shrink-0"><i className="bi bi-calendar-event"></i></span>
              <div>
                <p className="fw-bold text-primary mb-1">{item.projectName}</p>
                <h2 className="h5 fw-bold">{item.title}</h2>
                <p className="small text-secondary mb-0">{item.ownerName} · {formatDateTime(item.startAt)} ~ {formatDateTime(item.endAt)}</p>
              </div>
            </div>
          </NavLink>
        ))}
      </section>
    </div>
  )
}

export default SchedulesPage
