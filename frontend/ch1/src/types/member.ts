export interface LoginParam {
    email: string
    pw: string
}

export interface LoginInfo {
    email: string
    nickName?: string
    social?: boolean
    roleNames?: string[]
    accessToken?: string
    refreshToken?: string
}

export interface LoginResponse extends LoginInfo {
    error?: string
}
