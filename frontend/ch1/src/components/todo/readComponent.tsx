import { useEffect, useState } from "react";
import { getFileUrl, getOne, isImageFile } from "../../api/todoApi";
import type { Todo } from "../../types/todo";
import useCustomMove from "../../types/hooks/useCustomMove";
import type { UseCustomMoveReturn } from "../../types/global";

const ReadComponent = ({ tno }: { tno: number }) => {
    const initState: Todo = { tno: 0, title: '', writer: '', dueDate: null, complete: false, content: '', uploadFileNames: [] }
    const { moveToList, moveToModify }: UseCustomMoveReturn = useCustomMove()
    const [todo, setTodo] = useState<Todo>(initState)

    useEffect(() => {
        getOne(tno).then(data => {
            setTodo({
                ...data,
                uploadFileNames: data.uploadFileNames ?? []
            })
        })
    }, [tno])

    return (
        <article>
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#efe7db] pb-6">
                <div>
                    <p className="text-sm font-semibold text-[#8f3d2b]">글번호 {todo.tno}</p>
                    <h2 className="mt-2 text-3xl font-black tracking-tight">{todo.title}</h2>
                    <div className="mt-3 flex flex-wrap gap-3 text-sm text-[#6f675f]">
                        <span>작성자 {todo.writer}</span>
                        <span>날짜 {todo.dueDate || "-"}</span>
                        <span>{todo.complete ? "완료" : "진행"}</span>
                    </div>
                </div>
            </div>

            <div className="min-h-40 whitespace-pre-wrap text-[15px] leading-7 text-[#3f3832]">
                {todo.content || "내용이 없습니다."}
            </div>

            <section className="mt-8">
                <h3 className="mb-3 text-sm font-bold">첨부파일</h3>
                {todo.uploadFileNames.length === 0 && (
                    <p className="text-sm text-[#6f675f]">첨부된 파일이 없습니다.</p>
                )}
                <div className="grid gap-4 md:grid-cols-2">
                    {todo.uploadFileNames.map(fileName => (
                        <a
                            key={fileName}
                            href={getFileUrl(fileName)}
                            target="_blank"
                            rel="noreferrer"
                            className="overflow-hidden rounded-2xl border border-[#e6ddd0] bg-[#fbf7f1]"
                        >
                            {isImageFile(fileName) ? (
                                <img alt={fileName} src={getFileUrl(fileName)} className="h-48 w-full object-cover" />
                            ) : (
                                <div className="flex h-24 items-center px-4 text-sm font-semibold">파일 열기</div>
                            )}
                            <div className="truncate px-4 py-3 text-sm text-[#6f675f]">{fileName}</div>
                        </a>
                    ))}
                </div>
            </section>

            <div className="mt-8 flex justify-end gap-2">
                <button type="button" className="board-btn board-btn-ghost" onClick={() => moveToList()}>목록</button>
                <button type="button" className="board-btn board-btn-primary" onClick={() => moveToModify(todo.tno)}>수정</button>
            </div>
        </article>
    );
}

export default ReadComponent;
