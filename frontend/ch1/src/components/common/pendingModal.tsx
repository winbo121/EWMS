const PendingModal = () => {
    return (
        <div className="fixed inset-0 z-[1055] flex items-center justify-center bg-black/40">
            <div className="board-card px-10 py-8 text-lg font-black">
                처리 중입니다...
            </div>
        </div>
    );
};

export default PendingModal;
