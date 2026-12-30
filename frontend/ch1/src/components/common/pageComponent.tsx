import type { PageComponentProps } from "../../types/global";

const PageComponent = ({ listData, movePage }: PageComponentProps<any>) => {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2 px-4 py-6">
            {listData.prev ?
                <button
                    type="button"
                    className="board-btn board-btn-ghost px-4 py-2 text-sm"
                    onClick={() => movePage({ page: listData.prevPage })}>
                    이전
                </button> : <></>}
            {listData.pageNumList.map(pageNum =>
                <button
                    type="button"
                    key={pageNum}
                    className={`h-10 w-10 rounded-full text-sm font-bold ${listData.current === pageNum ? "bg-[#8f3d2b] text-white" : "bg-[#efe7db] text-[#1c1917]"}`}
                    onClick={() => movePage({ page: pageNum })}>
                    {pageNum}
                </button>
            )}
            {listData.next ?
                <button
                    type="button"
                    className="board-btn board-btn-ghost px-4 py-2 text-sm"
                    onClick={() => movePage({ page: listData.nextPage })}>
                    다음
                </button> : <></>}
        </div>
    )
}

export default PageComponent;
