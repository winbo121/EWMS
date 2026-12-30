import LoginComponent from "../../components/member/loginComponent"

function LoginPage() {
    return (
        <div className="row g-4 align-items-stretch">
            <div className="col-lg-6 d-none d-lg-block">
                <div className="wf-login-photo h-100 p-4 d-flex align-items-end">
                    <div className="text-white">
                        <p className="wf-page-kicker mb-2">WELCOME BACK</p>
                        <h2 className="fw-bold">오늘도 팀과 함께<br />멋진 하루를 시작해요</h2>
                    </div>
                </div>
            </div>
            <div className="col-lg-6">
                <LoginComponent />
            </div>
        </div>
    )
}

export default LoginPage
