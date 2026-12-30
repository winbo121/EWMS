import { useParams } from "react-router";
import ReadComponent from "../../components/todo/readComponent";

function ReadPage() {
    const { tno } = useParams();

    return (
        <div className="board-card p-6 md:p-8">
            <ReadComponent tno={Number(tno)} />
        </div>
    );
}

export default ReadPage;
