import { Outlet, useLocation } from "react-router"
import { useSelector } from "react-redux"
import BasicMenu from "../components/menus/basicMenu"
import type { RootState } from "../store"

function BasicLayout() {
  const loginState = useSelector((state: RootState) => state.loginSlice)
  const location = useLocation()
  const isHome = location.pathname === "/"

  if (!loginState.email) {
    return (
      <div className="min-vh-100">
        <BasicMenu />
        <main className={isHome ? "" : "wf-public-shell py-4 py-md-5"}>
          <Outlet />
        </main>
      </div>
    )
  }

  return (
    <div className="wf-app">
      <div className="d-none d-lg-flex">
        <BasicMenu />
      </div>
      <div className="wf-content">
        <header className="wf-topbar d-lg-none d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <span className="wf-brand-mark">W</span>
            <strong>WorkFlow AI</strong>
          </div>
          <button
            className="btn btn-outline-secondary btn-sm"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#wfSidebar"
            aria-controls="wfSidebar"
          >
            <i className="bi bi-list"></i>
          </button>
        </header>
        <div className="offcanvas offcanvas-start text-bg-dark d-lg-none" tabIndex={-1} id="wfSidebar">
          <div className="offcanvas-header">
            <h5 className="offcanvas-title">메뉴</h5>
            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Close"></button>
          </div>
          <div className="offcanvas-body p-0">
            <BasicMenu />
          </div>
        </div>
        <main className="wf-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default BasicLayout
