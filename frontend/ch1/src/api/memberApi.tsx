import axios from "axios"
import { API_SERVER_HOST } from "./apiHost"
import type { LoginParam, LoginResponse } from "../types/member"

const host = `${API_SERVER_HOST}/api/member`

// Spring Security formLogin은 username, password 폼 파라미터를 받는다.
export const loginPost = async (loginParam: LoginParam): Promise<LoginResponse> => {

    const form = new URLSearchParams()
    form.append('username', loginParam.email)
    form.append('password', loginParam.pw)

    const res = await axios.post(`${host}/login`, form)

    return res.data
}

export const refreshJWTPost = async (accessToken: string, refreshToken: string) => {

    const form = new URLSearchParams()
    form.append('refreshToken', refreshToken)

    const res = await axios.post(`${host}/refresh`, form, {
        headers: { "Authorization": `Bearer ${accessToken}` }
    })

    return res.data as { accessToken: string, refreshToken: string }
}
