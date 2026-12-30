import { lazy, Suspense } from "react";
import { Navigate } from "react-router";
import { requireLogin } from "../util/loginGuard";

const Loading = () => <div className="board-card p-10 text-center text-[#6f675f]">게시판을 불러오는 중...</div>
const TodoIndex = lazy(() => import("../pages/todo/indexPage"))
const TodoList = lazy(() => import("../pages/todo/listPage"))
const TodoRead = lazy(() => import("../pages/todo/readPage"))
const TodoAdd = lazy(() => import("../pages/todo/addPage"))
const TodoModify = lazy(() => import("../pages/todo/modifyPage"))

const todoRouter = () => {
    return (
        {
            path: 'todo',
            loader: requireLogin,
            Component: TodoIndex,
            children: [
                {
                    index: true,
                    element: <Navigate to="list" replace />,
                },
                {
                    path: 'list',
                    element: <Suspense fallback={<Loading />}><TodoList /></Suspense>,
                },
                {
                    path: 'read/:tno',
                    element: <Suspense fallback={<Loading />}><TodoRead /></Suspense>,
                },
                {
                    path: 'add',
                    element: <Suspense fallback={<Loading />}><TodoAdd /></Suspense>,
                },
                {
                    path: 'modify/:tno',
                    element: <Suspense fallback={<Loading />}><TodoModify /></Suspense>,
                }
            ]
        }
    )
}
export default todoRouter
