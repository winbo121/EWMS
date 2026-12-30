import { useEffect, useState } from "react"
import { formatDateTime, getNotifications, readNotification } from "../api/workflowApi"
import PageHero from "../components/common/pageHero"
import type { NotificationItem } from "../types/workflow"

function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([])

  const load = () => getNotifications().then(setItems)
  useEffect(() => { load() }, [])

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker="NOTIFICATIONS"
        title="알림"
        text="배정, 승인, 회의 소식이 담당자에게 바로 도착합니다."
        image="/images/table.jpg"
      />
      <section className="d-flex flex-column gap-3">
        {items.map(item => (
          <article key={item.notificationId} className={`card p-4 ${item.readYn ? "opacity-75" : ""}`}>
            <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
              <div>
                <span className="badge text-bg-primary-subtle text-primary-emphasis">{item.notiType}</span>
                <h2 className="h5 fw-bold mt-2 mb-0">{item.title}</h2>
              </div>
              {!item.readYn && (
                <button className="btn btn-outline-secondary btn-sm" onClick={async () => { await readNotification(item.notificationId); load() }}>
                  읽음
                </button>
              )}
            </div>
            <p className="text-secondary mt-3 mb-2">{item.message}</p>
            <p className="small text-secondary mb-0">{item.senderName} · {formatDateTime(item.createdAt)}</p>
          </article>
        ))}
      </section>
    </div>
  )
}

export default NotificationsPage
