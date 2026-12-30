import PageHero from "../components/common/pageHero"

function AboutPage() {
  const items = [
    { image: "/images/team.jpg", title: "프로젝트와 배정", text: "프로젝트가 생기면 인원이 들어가고, 팀장 또는 PM이 개발자에게 업무를 배정합니다." },
    { image: "/images/planner.jpg", title: "일정과 알림", text: "업무마다 시작일과 마감일이 있고, 일정에 등록된 뒤 개발자에게 알림이 갑니다." },
    { image: "/images/group.jpg", title: "단계 승인", text: "개발이 끝나면 테스터가 테스트 후 승인하고, PM 승인 다음 고객이 최종 승인합니다." },
    { image: "/images/meeting.jpg", title: "지연 시 회의", text: "진행이 늦어지거나 마감에 못 미치면 해당 고객과 PM이 회의를 열 수 있습니다." },
  ]

  return (
    <div className="d-flex flex-column gap-4">
      <PageHero
        kicker="ABOUT"
        title="프로젝트 관리 운영 방식"
        text="사람이 모이고, 일이 나뉘고, 함께 확인하는 흐름입니다."
        image="/images/celebrate.jpg"
      />
      <div className="row g-3">
        {items.map(item => (
          <div className="col-md-6" key={item.title}>
            <div className="card overflow-hidden h-100">
              <div className="wf-project-cover" style={{ backgroundImage: `url(${item.image})` }}></div>
              <div className="p-4">
                <h2 className="h5 fw-bold">{item.title}</h2>
                <p className="mb-0 text-secondary lh-lg">{item.text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export default AboutPage;
