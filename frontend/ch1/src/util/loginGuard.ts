import { redirect, type LoaderFunctionArgs } from "react-router"
import { getMember } from "./memberStorage"

// 로그인하지 않은 사용자는 로그인 화면으로 보낸다.
export const requireLogin = () => {
    if (!getMember()?.email) {
        throw redirect('/member/login')
    }
    return null
}

export const withLogin = <T>(loader: (args: LoaderFunctionArgs) => T) => {
    return (args: LoaderFunctionArgs) => {
        requireLogin()
        return loader(args)
    }
}
