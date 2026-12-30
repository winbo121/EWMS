import { Offcanvas } from "bootstrap"
import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { NavLink } from "react-router"
import { getMe } from "../../api/workflowApi"
import type { LoginInfo } from "../../slices/loginSlice"
import type { RootState } from "../../store"
import type { WfUser } from "../../types/workflow"

const menus = [
  { to: "/dashboard", label: "대시보드", icon: "bi-speedometer2" },
  { to: "/projects", label: "프로젝트", icon: "bi-kanban" },
  { to: "/tasks", label: "업무", icon: "bi-check2-square" },
  { to: "/approvals", label: "승인", icon: "bi-clipboard-check" },
  { to: "/schedules", label: "일정", icon: "bi-calendar3" },
  { to: "/meetings", label: "회의", icon: "bi-people" },
  { to: "/notifications", label: "알림", icon: "bi-bell" },
]

function closeMobileMenu() {
  const el = document.getElementById("wfSidebar")
  if (el) Offcanvas.getInstance(el)?.hide()
}

function BasicMenu() {
  const loginState: LoginInfo = useSelector((state: RootState) => state.loginSlice)
  const [me, setMe] = useState<WfUser | null>(null)

  useEffect(() => {
    if (!loginState.email) {
      setMe(null)
      return
    }
    getMe().then(setMe).catch(() => setMe(null))
  }, [loginState.email])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link wf-nav-link ${isActive ? "active" : ""}`

  if (!loginState.email) {
    return (
      <nav className="navbar navbar-expand-lg wf-navbar sticky-top">
        <div className="container">
          <NavLink to="/" className="navbar-brand d-flex align-items-center gap-2 fw-bold">
            <span className="wf-brand-mark">W</span>
            <span>
              WorkFlow AI
              <small className="d-none d-sm-block text-secondary fw-normal">프로젝트 업무 관리</small>
            </span>
          </NavLink>
          <div className="d-flex gap-2">
            <NavLink to="/about" className="btn btn-outline-secondary">운영 방식</NavLink>
            <NavLink to="/member/login" className="btn btn-primary">로그인</NavLink>
          </div>
        </div>
      </nav>
    )
  }

  return (
    <aside className="wf-sidebar">
      <NavLink to="/dashboard" className="d-flex align-items-center gap-3 text-white px-2" onClick={closeMobileMenu}>
        <span className="wf-brand-mark">W</span>
        <span>
          <span className="d-block fw-bold fs-5">WorkFlow AI</span>
          <span className="small" style={{ color: "var(--wf-sidebar-muted)" }}>프로젝트 업무 관리</span>
        </span>
      </NavLink>

      <nav className="nav flex-column gap-1">
        {menus.map(menu => (
          <NavLink key={menu.to} to={menu.to} className={linkClass} onClick={closeMobileMenu}>
            <i className={`bi ${menu.icon}`}></i>
            <span>
              {menu.label}
              {menu.to === "/notifications" && me?.unreadCount ? ` (${me.unreadCount})` : ""}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="wf-user-card">
        <p className="mb-1 fw-bold">{me?.userName || loginState.nickName || loginState.email}</p>
        <p className="mb-3 small" style={{ color: "var(--wf-sidebar-muted)" }}>
          {me?.position || "사용자"} · {(me?.roles || []).join(", ") || "USER"}
        </p>
        <NavLink to="/member/logout" className="btn btn-warning w-100" onClick={closeMobileMenu}>로그아웃</NavLink>
      </div>
    </aside>
  )
}

export default BasicMenu
