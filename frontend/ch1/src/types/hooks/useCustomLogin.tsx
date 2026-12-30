import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router"
import { loginPostAsync, logout } from "../../slices/loginSlice"
import type { AppDispath, RootState } from "../../store"
import type { LoginParam, LoginResponse } from "../member"

const useCustomLogin = () => {

    const navigate = useNavigate()

    const dispatch = useDispatch<AppDispath>()

    const loginState = useSelector((state: RootState) => state.loginSlice)

    const isLogin = !!loginState.email

    const doLogin = async (loginParam: LoginParam): Promise<LoginResponse | null> => {
        const action = await dispatch(loginPostAsync(loginParam))
        return loginPostAsync.fulfilled.match(action) ? action.payload : null
    }

    const doLogout = () => {
        dispatch(logout())
    }

    const moveToPath = (path: string) => {
        navigate({ pathname: path }, { replace: true })
    }

    const moveToLogin = () => {
        navigate({ pathname: '/member/login' }, { replace: true })
    }

    return { loginState, isLogin, doLogin, doLogout, moveToPath, moveToLogin }
}

export default useCustomLogin
