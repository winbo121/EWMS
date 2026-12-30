import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { deleteOne, getFileUrl, getOne, isImageFile, putOne } from "../../api/todoApi";
import type { TodoModify } from "../../types/todo";
import useCustomMove from "../../types/hooks/useCustomMove";
import ResultModalComponent from "../common/resultModalComponent";

const initState: TodoModify = { tno: 0, title: '', writer: '', dueDate: null, complete: false, content: '', uploadFileNames: [] }

const ModifyComponent = ({ tno }: { tno: number }) => {
    const [todo, setTodo] = useState<TodoModify>({ ...initState })
    const [keptFiles, setKeptFiles] = useState<string[]>([])
    const [newFiles, setNewFiles] = useState<File[]>([])
    const { moveToList, moveToRead } = useCustomMove()
    const [result, setResult] = useState<string | null>(null);

    useEffect(() => {
        getOne(tno).then(data => {
            const next = {
                ...data,
                uploadFileNames: data.uploadFileNames ?? []
            }
            setTodo(next)
            setKeptFiles(next.uploadFileNames)
        })
    }, [tno]);

    const handleChangeTodo = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setTodo((prevState) => ({
            ...prevState,
            [name]: name === "complete" ? value === "true" : value
        }))
    }

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        setNewFiles(e.target.files ? Array.from(e.target.files) : [])
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData()
        formData.append("title", todo.title)
        formData.append("writer", todo.writer)
        formData.append("content", todo.content || "")
        formData.append("dueDate", todo.dueDate || "")
        formData.append("complete", String(todo.complete))
        keptFiles.forEach(fileName => formData.append("uploadFileNames", fileName))
        newFiles.forEach(file => formData.append("files", file))

        putOne(tno, formData).then(() => {
            setResult('Modified')
        })
    }

    const handleClickDelete = () => {
        deleteOne(tno).then(() => {
            setResult('Deleted')
        })
    }

    const closeModal = () => {
        if (result === 'Deleted') {
            moveToList()
        } else {
            moveToRead(tno)
        }
    }

    return (
        <form className="space-y-5" onSubmit={handleSubmit}>
            {result && <ResultModalComponent title={'처리 결과'} content={result === 'Deleted' ? '삭제되었습니다.' : '수정되었습니다.'} callbackFn={closeModal}></ResultModalComponent>}

            <label className="block">
                <span className="mb-2 block text-sm font-bold">제목</span>
                <input className="board-input" name="title" value={todo.title} onChange={handleChangeTodo} required />
            </label>

            <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                    <span className="mb-2 block text-sm font-bold">작성자</span>
                    <input className="board-input bg-[#f7f1e8]" name="writer" value={todo.writer} readOnly />
                </label>
                <label className="block">
                    <span className="mb-2 block text-sm font-bold">날짜</span>
                    <input className="board-input" name="dueDate" type="date" value={todo.dueDate || ''} onChange={handleChangeTodo} />
                </label>
            </div>

            <label className="block">
                <span className="mb-2 block text-sm font-bold">내용</span>
                <textarea className="board-input min-h-40 resize-y" name="content" value={todo.content || ''} onChange={handleChangeTodo} />
            </label>

            <label className="block">
                <span className="mb-2 block text-sm font-bold">상태</span>
                <select className="board-input" name="complete" value={todo.complete ? 'true' : 'false'} onChange={handleChangeTodo}>
                    <option value="true">완료</option>
                    <option value="false">진행</option>
                </select>
            </label>

            <div>
                <span className="mb-2 block text-sm font-bold">기존 첨부파일</span>
                {keptFiles.length === 0 && <p className="text-sm text-[#6f675f]">남아 있는 파일이 없습니다.</p>}
                <div className="grid gap-3 md:grid-cols-2">
                    {keptFiles.map(fileName => (
                        <div key={fileName} className="overflow-hidden rounded-2xl border border-[#e6ddd0] bg-[#fbf7f1]">
                            {isImageFile(fileName) && (
                                <img alt={fileName} src={getFileUrl(fileName)} className="h-36 w-full object-cover" />
                            )}
                            <div className="flex items-center justify-between gap-3 px-4 py-3">
                                <span className="truncate text-sm">{fileName}</span>
                                <button
                                    type="button"
                                    className="board-btn board-btn-danger px-3 py-1 text-xs"
                                    onClick={() => setKeptFiles(prev => prev.filter(name => name !== fileName))}
                                >
                                    삭제
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <label className="block">
                <span className="mb-2 block text-sm font-bold">새 첨부파일</span>
                <input className="board-input" type="file" multiple onChange={handleFileChange} />
                {newFiles.length > 0 && (
                    <ul className="mt-3 space-y-1 text-sm text-[#6f675f]">
                        {newFiles.map(file => <li key={file.name}>{file.name}</li>)}
                    </ul>
                )}
            </label>

            <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="board-btn board-btn-danger" onClick={handleClickDelete}>삭제</button>
                <button type="button" className="board-btn board-btn-ghost" onClick={() => moveToList()}>목록</button>
                <button type="submit" className="board-btn board-btn-primary">수정</button>
            </div>
        </form>
    );
}

export default ModifyComponent;
