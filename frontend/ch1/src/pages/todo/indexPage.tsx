import { NavLink, Outlet } from "react-router";

function IndexPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.2em] text-[#8f3d2b]">BOARD</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight">게시판</h1>
          <p className="mt-2 text-sm text-[#6f675f]">글을 쓰고, 파일을 첨부하고, 목록에서 다시 확인할 수 있습니다.</p>
        </div>
        <div className="flex gap-2">
          <NavLink
            to="list"
            className={({ isActive }) => `board-btn text-sm ${isActive ? "board-btn-primary" : "board-btn-ghost"}`}
          >
            목록
          </NavLink>
          <NavLink
            to="add"
            className={({ isActive }) => `board-btn text-sm ${isActive ? "board-btn-primary" : "board-btn-ghost"}`}
          >
            글쓰기
          </NavLink>
        </div>
      </div>
      <Outlet />
    </div>
  );
}

export default IndexPage;
