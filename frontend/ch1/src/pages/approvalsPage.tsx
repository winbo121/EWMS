import { useEffect, useState } from "react"
import { approveApproval, getApprovals, rejectApproval, statusLabel } from "../api/workflowApi"
import PageHero from "../components/common/pageHero"
import StatusPill from "../components/common/statusPill"
import type { ApprovalItem } from "../types/workflow"

function ApprovalsPage() {
  const [items, setItems] = useState<ApprovalItem[]>([])
  const [comment, setComment] = useState("확인했습니다.")

  const load = () => getApprovals().then(setItems)
  useEffect(() => { load() }, [])

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker="APPROVALS"
        title="승인"
        text="테스터, PM, 고객이 차례로 확인하고 함께 마무리합니다."
        image="/images/celebrate.jpg"
      />
      <section className="card p-4">
        <label className="form-label fw-semibold">승인 의견</label>
        <input className="form-control" value={comment} onChange={e => setComment(e.target.value)} />
      </section>
      <section className="d-flex flex-column gap-3">
        {items.map(item => (
          <article key={item.approvalId} className="card p-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div>
                <h2 className="h4 fw-bold mb-1">{item.taskTitle || item.title}</h2>
                <p className="small text-secondary mb-0">요청자 {item.requesterName}</p>
              </div>
              <StatusPill status={item.status} />
            </div>
            <div className="row g-2 mt-2">
              {item.lines.map(line => (
                <div className="col-md-4" key={line.lineId}>
                  <div className="border rounded-4 p-3 h-100 bg-light">
                    <p className="fw-bold mb-1">{line.stepOrder}. {line.approverRole}</p>
                    <p className="small text-secondary mb-2">{line.approverName}</p>
                    <p className="fw-bold mb-0">{statusLabel(line.lineStatus)}</p>
                  </div>
                </div>
              ))}
            </div>
            {item.status === "IN_PROGRESS" && (
              <div className="d-flex flex-wrap gap-2 mt-3">
                <button className="btn btn-primary" onClick={async () => { await approveApproval(item.approvalId, comment); load() }}>승인</button>
                <button className="btn btn-outline-danger" onClick={async () => { await rejectApproval(item.approvalId, comment); load() }}>반려</button>
              </div>
            )}
          </article>
        ))}
      </section>
    </div>
  )
}

export default ApprovalsPage
