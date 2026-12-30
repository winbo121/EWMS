import type { ResultModal } from "../../types/global";

function ResultModalComponent({ title, content, callbackFn }: ResultModal) {

    return (
        <div
            className="fixed inset-0 z-[1055] flex items-center justify-center bg-black/40 px-4"
            onClick={() => {
                if (callbackFn) {
                    callbackFn();
                }
            }}
        >
            <div
                className="board-card w-full max-w-md p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="text-xl font-black">{title}</div>
                <div className="mt-3 text-[#6f675f]">{content}</div>
                <div className="mt-6 flex justify-end">
                    <button
                        className="board-btn board-btn-primary"
                        onClick={() => {
                            if (callbackFn) {
                                callbackFn();
                            }
                        }}
                    >
                        확인
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ResultModalComponent;
