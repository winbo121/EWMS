import jwtAxios from "../util/jwtUtil"
import type { PageParam } from "../types/global"

import { API_SERVER_HOST } from "./apiHost"

export { API_SERVER_HOST }

const prefix = `${API_SERVER_HOST}/api/todo`

export const getOne = async (tno: number) => {
    const res = await jwtAxios.get(`${prefix}/${tno}`)
    return res.data
}

export const getList = async (pageParam: PageParam) => {
    const res = await jwtAxios.get(`${prefix}/list`, { params: pageParam })
    return res.data
}

export const postAdd = async (formData: FormData) => {
    const res = await jwtAxios.post(`${prefix}/regist`, formData)
    return res.data
}

export const deleteOne = async (tno: number) => {
    const res = await jwtAxios.delete(`${prefix}/${tno}`)
    return res.data
}

export const putOne = async (tno: number, formData: FormData) => {
    const res = await jwtAxios.put(`${prefix}/${tno}`, formData)
    return res.data
}

export const getFileUrl = (fileName: string) => `${prefix}/view/${encodeURIComponent(fileName)}`

export const isImageFile = (fileName: string) => /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(fileName)
