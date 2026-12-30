import useCustomLogin from "../../types/hooks/useCustomLogin"

function LogoutComponent() {

    const { doLogout, moveToPath } = useCustomLogin()

    const handleClickLogout = () => {
        doLogout()
        moveToPath('/')
    }

    return (
        <div className="card p-4 p-md-5 text-center">
            <p className="wf-page-kicker mb-2" style={{ color: "#d6336c" }}>LOGOUT</p>
            <h1 className="fw-bold">로그아웃</h1>
            <p className="text-secondary mt-2">로그아웃 하시겠습니까?</p>
            <button
                type="button"
                className="btn btn-danger mt-3"
                onClick={handleClickLogout}
            >
                로그아웃
            </button>
        </div>
    )
}

export default LogoutComponent
