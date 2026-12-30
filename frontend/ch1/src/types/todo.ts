export interface Todo {
    tno: number
    title: string
    writer: string
    dueDate: string | null
    complete: boolean
    content: string | null
    uploadFileNames: string[]
}

export interface TodoAdd {
    title: string
    writer: string
    dueDate: string
    complete: boolean
    content: string
}

export interface TodoModify {
    tno: number
    title: string
    writer: string
    dueDate: string | null
    complete: boolean
    content: string | null
    uploadFileNames: string[]
}
