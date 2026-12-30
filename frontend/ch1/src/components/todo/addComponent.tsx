import { useState, type ChangeEvent, type FormEvent } from "react";
import type { TodoAdd } from "../../types/todo";
import type { UseCustomMoveReturn } from "../../types/global";
import useCustomMove from "../../types/hooks/useCustomMove";
import { postAdd } from "../../api/todoApi";
import ResultModalComponent from "../common/resultModalComponent";

const initState: TodoAdd = {
    title: '',
    writer: '',
    dueDate: '',
    complete: false,
    content: ''
}

function AddComponent() {
    const [todo, setTodo] = useState<TodoAdd>({ ...initState })
    const [files, setFiles] = useState<File[]>([])
    const [result, setResult] = useState<string | null>(null);
    const { moveToList }: UseCustomMoveReturn = useCustomMove()

    const handleChangeTodo = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setTodo((prevState) => ({
            ...prevState,
            [name]: name === "complete" ? value === "true" : value
        }))
    }

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        setFiles(e.target.files ? Array.from(e.target.files) : [])
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        const formData = new FormData()
        formData.append("title", todo.title)
        formData.append("writer", todo.writer)
        formData.append("content", todo.content)
        formData.append("dueDate", todo.dueDate)
        formData.append("complete", String(todo.complete))
        files.forEach(file => formData.append("files", file))

        postAdd(formData).then(result => {
            setResult(result.Result);
            setTodo({ ...initState })
            setFiles([])
        }).catch(e => {
            console.error(e);
        })
    }

    const closeModal = (): void => {
        setResult(null);
        moveToList();
    }

    return (
        <form className="space-y-5" onSubmit={handleSubmit}>
            {result && <ResultModalComponent title={"등록 완료"} content={"게시글이 등록되었습니다."} callbackFn={closeModal} />}

            <label className="block">
                <span className="mb-2 block text-sm font-bold">제목</span>
                <input className="board-input" name="title" value={todo.title} onChange={handleChangeTodo} required />
            </label>

            <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                    <span className="mb-2 block text-sm font-bold">작성자</span>
                    <input className="board-input" name="writer" value={todo.writer} onChange={handleChangeTodo} required />
                </label>
                <label className="block">
                    <span className="mb-2 block text-sm font-bold">날짜</span>
                    <input className="board-input" name="dueDate" type="date" value={todo.dueDate} onChange={handleChangeTodo} required />
                </label>
            </div>

            <label className="block">
                <span className="mb-2 block text-sm font-bold">내용</span>
                <textarea className="board-input min-h-40 resize-y" name="content" value={todo.content} onChange={handleChangeTodo} required />
            </label>

            <label className="block">
                <span className="mb-2 block text-sm font-bold">상태</span>
                <select className="board-input" name="complete" value={String(todo.complete)} onChange={handleChangeTodo}>
                    <option value="false">진행</option>
                    <option value="true">완료</option>
                </select>
            </label>

            <label className="block">
                <span className="mb-2 block text-sm font-bold">첨부파일</span>
                <input className="board-input" type="file" name="files" multiple onChange={handleFileChange} />
                {files.length > 0 && (
                    <ul className="mt-3 space-y-1 text-sm text-[#6f675f]">
                        {files.map(file => <li key={file.name}>{file.name}</li>)}
                    </ul>
                )}
            </label>

            <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="board-btn board-btn-ghost" onClick={() => moveToList()}>목록</button>
                <button type="submit" className="board-btn board-btn-primary">등록</button>
            </div>
        </form>
    )
}

export default AddComponent;
