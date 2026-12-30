import { useParams } from "react-router";
import ModifyComponent from "../../components/todo/modifyComponent";

function ModifyPage() {
    const { tno } = useParams()

    return (
        <div className="board-card p-6 md:p-8">
            <h2 className="mb-6 text-2xl font-black">글 수정</h2>
            <ModifyComponent tno={Number(tno)} />
        </div>
    );
}

export default ModifyPage;
