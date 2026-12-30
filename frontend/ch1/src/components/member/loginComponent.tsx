import { useState, type ChangeEvent, type FormEvent } from "react"
import useCustomLogin from "../../types/hooks/useCustomLogin"
import type { LoginParam } from "../../types/member"

const initState: LoginParam = {
    email: '',
    pw: ''
}

function LoginComponent() {

    const [loginParam, setLoginParam] = useState<LoginParam>({ ...initState })
    const [error, setError] = useState<string>('')
    const [pending, setPending] = useState<boolean>(false)

    const { doLogin, moveToPath } = useCustomLogin()

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setLoginParam(prev => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')
        setPending(true)

        const data = await doLogin(loginParam)

        setPending(false)

        if (data?.accessToken) {
            moveToPath('/dashboard')
            return
        }

        if (data?.error === 'ERROR_LOGIN') {
            setError('이메일 또는 비밀번호를 확인하세요.')
            return
        }

        setError('로그인 요청 중 오류가 발생했습니다.')
    }

    return (
        <form onSubmit={handleSubmit} className="card p-4 p-md-5">
            <p className="wf-page-kicker mb-2" style={{ color: "#d6336c" }}>LOGIN</p>
            <h1 className="fw-bold">로그인</h1>
            <p className="text-secondary">프로젝트 업무를 이용하려면 먼저 로그인하세요.</p>
            <div className="alert alert-warning border-0 small mb-4">
                샘플 계정: pm@workflow.com / dev@workflow.com / tester@workflow.com / customer@workflow.com<br />
                비밀번호는 모두 1111 입니다.
            </div>

            <div className="mb-3">
                <label className="form-label fw-semibold" htmlFor="email">이메일</label>
                <input className="form-control"
                    id="email"
                    name="email"
                    type={'text'}
                    value={loginParam.email}
                    onChange={handleChange}
                    autoComplete="username"
                    required
                />
            </div>
            <div className="mb-3">
                <label className="form-label fw-semibold" htmlFor="pw">비밀번호</label>
                <input className="form-control"
                    id="pw"
                    name="pw"
                    type={'password'}
                    value={loginParam.pw}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                />
            </div>
            {error && <div role="alert" className="alert alert-danger py-2">{error}</div>}
            <button
                type="submit"
                disabled={pending}
                className="btn btn-primary w-100 py-2"
            >
                {pending ? '확인 중...' : '로그인'}
            </button>
        </form>
    )
}

export default LoginComponent
