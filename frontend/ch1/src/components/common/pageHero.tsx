import type { ReactNode } from "react"

function PageHero({
  kicker,
  title,
  text,
  image,
  action,
}: {
  kicker: string
  title: string
  text: string
  image: string
  action?: ReactNode
}) {
  return (
    <section className="wf-hero" style={{ backgroundImage: `url(${image})` }}>
      <div className="wf-hero-overlay">
        <div>
          <p className="wf-page-kicker mb-2">{kicker}</p>
          <h1 className="fw-bold mb-2">{title}</h1>
          <p className="mb-0">{text}</p>
        </div>
        {action}
      </div>
    </section>
  )
}

export default PageHero
