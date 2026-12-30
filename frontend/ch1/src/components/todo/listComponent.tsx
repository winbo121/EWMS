import { useEffect, useState } from "react";
import type { PageResponseDTO, UseCustomMoveReturn } from "../../types/global";
import useCustomMove from "../../types/hooks/useCustomMove";
import { getList } from "../../api/todoApi";
import type { Todo } from "../../types/todo";
import PageComponent from "../../components/common/pageComponent";

const initState: PageResponseDTO<Todo> = {
    dtoList: [],
    pageNumList: [],
    pageRequestDTO: null,
    prev: false,
    next: false,
    totalCount: 0,
    prevPage: 0,
    nextPage: 0,
    totalPage: 0,
    current: 0
}

function ListComponent() {
    const { page, size, moveToRead, moveToList }: UseCustomMoveReturn = useCustomMove()
    const [listData, setListData] = useState<PageResponseDTO<Todo>>(initState)

    useEffect(() => {
        getList({ page, size }).then(data => {
            setListData(data)
        })
    }, [page, size])

    return (
        <div>
            <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-[#f7f1e8] text-[#6f675f]">
                        <tr>
                            <th className="px-5 py-4 font-semibold">번호</th>
                            <th className="px-5 py-4 font-semibold">제목</th>
                            <th className="px-5 py-4 font-semibold">작성자</th>
                            <th className="px-5 py-4 font-semibold">날짜</th>
                            <th className="px-5 py-4 font-semibold">첨부</th>
                            <th className="px-5 py-4 font-semibold">상태</th>
                        </tr>
                    </thead>
                    <tbody>
                        {listData.dtoList.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-5 py-16 text-center text-[#6f675f]">
                                    아직 등록된 글이 없습니다.
                                </td>
                            </tr>
                        )}
                        {listData.dtoList.map(todo => (
                            <tr
                                key={todo.tno}
                                className="cursor-pointer border-t border-[#efe7db] transition hover:bg-[#fbf7f1]"
                                onClick={() => moveToRead(todo.tno)}
                            >
                                <td className="px-5 py-4 font-semibold text-[#8f3d2b]">{todo.tno}</td>
                                <td className="px-5 py-4 font-semibold">{todo.title}</td>
                                <td className="px-5 py-4 text-[#6f675f]">{todo.writer}</td>
                                <td className="px-5 py-4 text-[#6f675f]">{todo.dueDate || "-"}</td>
                                <td className="px-5 py-4">
                                    {todo.uploadFileNames?.length ? (
                                        <span className="rounded-full bg-[#efe7db] px-3 py-1 text-xs font-bold text-[#8f3d2b]">
                                            {todo.uploadFileNames.length}개
                                        </span>
                                    ) : (
                                        <span className="text-[#b0a79c]">-</span>
                                    )}
                                </td>
                                <td className="px-5 py-4">
                                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${todo.complete ? "bg-[#e7f3ea] text-[#2f6b3a]" : "bg-[#f8ece8] text-[#8f3d2b]"}`}>
                                        {todo.complete ? "완료" : "진행"}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="space-y-3 p-4 md:hidden">
                {listData.dtoList.length === 0 && (
                    <p className="py-10 text-center text-sm text-[#6f675f]">아직 등록된 글이 없습니다.</p>
                )}
                {listData.dtoList.map(todo => (
                    <button
                        type="button"
                        key={todo.tno}
                        className="w-full rounded-2xl border border-[#efe7db] bg-[#fffdf9] p-4 text-left"
                        onClick={() => moveToRead(todo.tno)}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-xs font-bold text-[#8f3d2b]">#{todo.tno}</span>
                            <span className={`rounded-full px-3 py-1 text-xs font-bold ${todo.complete ? "bg-[#e7f3ea] text-[#2f6b3a]" : "bg-[#f8ece8] text-[#8f3d2b]"}`}>
                                {todo.complete ? "완료" : "진행"}
                            </span>
                        </div>
                        <div className="mt-2 text-base font-black">{todo.title}</div>
                        <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#6f675f]">
                            <span>{todo.writer}</span>
                            <span>{todo.dueDate || "-"}</span>
                            <span>{todo.uploadFileNames?.length ? `첨부 ${todo.uploadFileNames.length}개` : "첨부 없음"}</span>
                        </div>
                    </button>
                ))}
            </div>

            <PageComponent listData={listData} movePage={moveToList}></PageComponent>
        </div>
    )
}

export default ListComponent;
