import { NavLink } from "react-router";
import { useSelector } from "react-redux";
import type { RootState } from "../store";

function MainPage() {
    const loginState = useSelector((state: RootState) => state.loginSlice)

    return (
        <>
            <section className="wf-home-hero">
                <div className="wf-home-hero-inner">
                    <p className="wf-page-kicker mb-2">WORKFLOW AI</p>
                    <h1 className="display-4 fw-bold lh-sm">같이 웃고, 같이 만들고,<br />마감까지 함께 갑니다</h1>
                    <p className="mt-3 col-lg-7 lh-lg">
                        프로젝트가 생기면 팀이 모이고, PM이 업무를 나눠 줍니다.
                        일정과 알림이 따라오고, 개발이 끝나면 테스터, PM, 고객이 차례로 확인합니다.
                    </p>
                    <div className="d-flex flex-wrap gap-2 mt-4">
                        {loginState.email ? (
                            <NavLink to="/dashboard" className="btn btn-primary btn-lg">대시보드 바로가기</NavLink>
                        ) : (
                            <NavLink to="/member/login" className="btn btn-primary btn-lg">로그인하고 시작하기</NavLink>
                        )}
                        <NavLink to="/about" className="btn btn-light btn-lg">운영 방식 보기</NavLink>
                    </div>
                </div>
            </section>

            <section className="wf-public-shell py-5">
                <div className="row g-3">
                    <div className="col-md-4">
                        <div className="wf-photo-tile" style={{ backgroundImage: "url(/images/team.jpg)" }}></div>
                    </div>
                    <div className="col-md-4">
                        <div className="wf-photo-tile" style={{ backgroundImage: "url(/images/meeting.jpg)" }}></div>
                    </div>
                    <div className="col-md-4">
                        <div className="wf-photo-tile" style={{ backgroundImage: "url(/images/sticky.jpg)" }}></div>
                    </div>
                </div>

                <div className="row g-3 mt-2">
                    {[
                        { icon: "bi-people", title: "팀이 모입니다", text: "프로젝트가 생기면 개발자, 테스터, PM, 고객이 한 팀에 들어갑니다." },
                        { icon: "bi-lightning-charge", title: "업무가 날아갑니다", text: "배정과 동시에 일정에 올라가고, 담당자에게 알림이 갑니다." },
                        { icon: "bi-stars", title: "함께 마무리합니다", text: "테스트, PM 확인, 고객 최종 승인까지 한 흐름으로 이어집니다." },
                    ].map(item => (
                        <div className="col-md-4" key={item.title}>
                            <div className="card p-4 h-100">
                                <div className="wf-stat-icon mb-3"><i className={`bi ${item.icon}`}></i></div>
                                <h2 className="h5 fw-bold">{item.title}</h2>
                                <p className="mb-0 text-secondary lh-lg">{item.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </>
    );
}

export default MainPage;
