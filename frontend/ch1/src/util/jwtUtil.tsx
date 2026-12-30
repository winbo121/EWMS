import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios"
import { refreshJWTPost } from "../api/memberApi"
import { getMember } from "./memberStorage"
import store from "../store"
import { login, logout } from "../slices/loginSlice"
import type { LoginInfo } from "../types/member"

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean }

const jwtAxios = axios.create()

let refreshPromise: Promise<LoginInfo> | null = null

const refreshJWT = (member: LoginInfo): Promise<LoginInfo> => {

    // 여러 요청이 동시에 만료되면 재발급은 한 번만 요청한다.
    if (!refreshPromise) {
        refreshPromise = refreshJWTPost(member.accessToken!, member.refreshToken!)
            .then(result => {
                const newMember: LoginInfo = {
                    ...member,
                    accessToken: result.accessToken,
                    refreshToken: result.refreshToken
                }
                store.dispatch(login(newMember))
                return newMember
            })
            .finally(() => {
                refreshPromise = null
            })
    }

    return refreshPromise
}

const forceLogout = () => {
    store.dispatch(logout())
    window.location.href = '/member/login'
}

//before request
const beforeReq = (config: InternalAxiosRequestConfig) => {

    const memberInfo = getMember()

    if (memberInfo?.accessToken) {
        config.headers.Authorization = `Bearer ${memberInfo.accessToken}`
    }

    return config
}

//fail response
const responseFail = async (err: AxiosError<{ error?: string }>) => {

    const config = err.config as RetryConfig | undefined
    const errorCode = err.response?.data?.error
    const memberInfo = getMember()

    if (errorCode === "ERROR_ACCESS_TOKEN_EXPIRED" && config && !config._retry && memberInfo?.accessToken && memberInfo.refreshToken) {

        config._retry = true

        try {
            const alreadyRefreshed = config.headers.Authorization !== `Bearer ${memberInfo.accessToken}`
            const newMember = alreadyRefreshed ? memberInfo : await refreshJWT(memberInfo)
            config.headers.Authorization = `Bearer ${newMember.accessToken}`
        } catch (refreshErr) {
            forceLogout()
            return Promise.reject(refreshErr)
        }

        return jwtAxios(config)
    }

    if (errorCode === "ERROR_ACCESS_TOKEN" || errorCode === "ERROR_ACCESS_TOKEN_EXPIRED") {
        forceLogout()
    }

    return Promise.reject(err)
}

jwtAxios.interceptors.request.use(beforeReq)
jwtAxios.interceptors.response.use(res => res, responseFail)

export default jwtAxios
