import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Icon } from './Icons'
import ProjectVisual from './ProjectVisual'
import { featuredProjects, spaceColony, projectUrl, steamUrl, type Project } from './projects'

function ProjectSlides({ project }: { project: Project }) {
  const reduced = useReducedMotion()
  const [paused, pause] = useState(Boolean(reduced))
  const [slide, show] = useState(0)
  const frame = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const photos = project.images
  const interval = project === spaceColony ? 5500 : 6700
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => pause(motion.matches)
    motion.addEventListener('change', update)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(frame.current!)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', update)
    }
  }, [])
  useEffect(() => {
    if (paused || !visible) return
    const timer = window.setInterval(() => {
      const next = frame.current?.querySelector<HTMLImageElement>('[data-next]')
      if (next?.naturalWidth && !document.hidden && !document.querySelector('dialog[open]')) {
        show(i => (i + 1) % photos.length)
      }
    }, interval)
    return () => clearInterval(timer)
  }, [paused, visible, photos.length, interval])
  return <>
    <div className={'art art-' + project.slug} aria-hidden="true" ref={frame}>
      {photos.map(({ src }, i) => {
        const next = i === (slide + 1) % photos.length
        const previous = i === (slide + photos.length - 1) % photos.length
        if (i !== slide && !(next && !paused && visible) && !(previous && visible && !paused)) return null
        return <img src={src} key={src} alt="" data-next={next || undefined} style={{ opacity: i === slide ? 1 : 0 }} />
      })}
    </div>
    <div className="cycle">
      <span>{slide + 1} / {photos.length}</span>
      <button className="circle" aria-label={(paused ? 'Play' : 'Pause') + ' ' + project.title + ' slideshow'}
        onClick={() => pause(!paused)}><Icon name={paused ? 'play' : 'pause'} size={15} /></button>
    </div>
  </>
}

function trackLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const card = event.currentTarget
  const { left, top } = card.getBoundingClientRect()
  card.style.setProperty('--light-x', (event.clientX - left) + 'px')
  card.style.setProperty('--light-y', (event.clientY - top) + 'px')
}

export function FeaturedProjects({ onWatch }: { onWatch: () => void }) {
  const reduced = useReducedMotion()
  return (
    <section className="featured" id="work" aria-label="Featured projects">
      {featuredProjects.map((project) => {
        const latest = project === spaceColony
        return (
          <article key={project.slug} className={'feature ' + project.slug}
            onPointerMove={reduced ? undefined : trackLight}>
            <ProjectSlides project={project} />
            <div className="feature-top">
              <span className="tag">
                {latest ? <Icon name="spark" size={16} /> : <span className="dot" />}
                {latest ? 'Latest project' : 'Available now'}
              </span>
            </div>
            <div className="feature-copy">
              <h2>
                <a href={projectUrl(project)}>{project.title}</a>
              </h2>
              <p>{project.summary}</p>
              {latest ? (
                <button className="action" onClick={onWatch} aria-label="Watch Space Colony trailer">
                  <Icon name="play" size={17} /> Watch trailer
                </button>
              ) : (
                <a className="action" href={steamUrl('homepage')} target="_blank" rel="noreferrer"
                  aria-label="Buy Ping Pan on Steam">
                  <Icon name="steam" /> Buy on Steam
                </a>
              )}
            </div>
          </article>
        )
      })}
    </section>
  )
}

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <motion.article layout="position" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
      <a href={projectUrl(project)} className="project-card">
        <ProjectVisual project={project} />
        <div className="card-copy">
          <h3>{project.title} <Icon name="diagonal" /></h3>
          <p>{project.summary}</p>
        </div>
      </a>
    </motion.article>
  )
}
