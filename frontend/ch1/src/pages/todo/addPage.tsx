import AddComponent from "../../components/todo/addComponent";

function AddPage() {
    return (
        <div className="board-card p-6 md:p-8">
            <h2 className="mb-6 text-2xl font-black">새 글 작성</h2>
            <AddComponent />
        </div>
    );
}

export default AddPage;
