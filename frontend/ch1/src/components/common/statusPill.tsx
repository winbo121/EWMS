import { statusLabel } from "../../api/workflowApi"

function StatusPill({ status, delayed }: { status?: string; delayed?: boolean }) {
  const tone = delayed
    ? "text-bg-danger"
    : status === "DONE" || status === "APPROVED"
      ? "text-bg-success"
      : status === "IN_PROGRESS"
        ? "text-bg-primary"
        : "text-bg-secondary"

  return <span className={`badge rounded-pill ${tone}`}>{delayed ? "지연" : statusLabel(status)}</span>
}

export default StatusPill
