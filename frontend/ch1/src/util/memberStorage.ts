import type { LoginInfo } from "../types/member"

const STORAGE_KEY = "member"

// 로그인한 회원 정보와 JWT를 브라우저에 보관한다.
export const getMember = (): LoginInfo | null => {
    const value = localStorage.getItem(STORAGE_KEY)

    if (!value) {
        return null
    }

    try {
        return JSON.parse(value) as LoginInfo
    } catch {
        localStorage.removeItem(STORAGE_KEY)
        return null
    }
}

export const setMember = (member: LoginInfo) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(member))
}

export const removeMember = () => {
    localStorage.removeItem(STORAGE_KEY)
}
