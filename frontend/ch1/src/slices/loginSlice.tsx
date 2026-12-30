import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { loginPost } from "../api/memberApi"
import { getMember, removeMember, setMember } from "../util/memberStorage"
import type { LoginInfo, LoginParam } from "../types/member"

export type { LoginInfo }

const initState:LoginInfo ={
    email:''
}

const loadMember = ():LoginInfo => {
    return getMember() ?? initState
}

export const loginPostAsync = createAsyncThunk('loginPostAsync', (param:LoginParam) => {
    return loginPost(param)
})

const loginSlice = createSlice ({
    name:'loginSlice',
    initialState: loadMember,
    reducers:{
        login: (_state, action:PayloadAction<LoginInfo>) => {
            console.log("login......")
            setMember(action.payload)
            return { ...action.payload }
        },
        logout:() => {
             console.log("logout......")
             removeMember()
             return { ...initState }
        }
    },
    extraReducers: (builder) => {
        builder.addCase(loginPostAsync.fulfilled, (_state, action) => {
            console.log("fulfilled")

            const payload = action.payload

            // 로그인 실패 시 서버는 { error: "ERROR_LOGIN" }을 돌려준다.
            if (payload.error) {
                return
            }

            setMember(payload)
            return { ...payload }
        })
    }
})

export const {login,logout} =loginSlice.actions

export default loginSlice
