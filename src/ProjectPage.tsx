import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Icon } from './Icons'
import { pingPan, projects, projectUrl, steamUrl, type Project } from './projects'
import ProjectVisual from './ProjectVisual'

export function Viewer({ project, start, close }: {
  project: Project
  start: number | 'video'
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(start === 'video' ? 0 : start)
  const touchStart = useRef(0)
  const image = project.images[index]
  const video = start === 'video'
  const count = project.images.length
  const step = (change: number) => setIndex(i => (i + count + change) % count)

  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])

  return (
    <dialog ref={dialog} className="viewer" aria-label={project.title + (video ? ' trailer' : ' screenshots')}
      onCancel={close}
      onClick={event => { if (event.target === dialog.current) close() }}
      onKeyDown={event => {
        if (video) return
        if (event.key === 'ArrowRight') step(1)
        if (event.key === 'ArrowLeft') step(-1)
      }}>
      <button className="viewer-close circle" aria-label="Close" onClick={close}><Icon name="close" /></button>
      {video ? (
        <video aria-label={project.title + ' trailer'} src={project.video} playsInline autoPlay controls
          poster={image.src} />
      ) : (
        <figure onTouchStart={e => { touchStart.current = e.touches[0].clientX }}
          onTouchEnd={e => {
            const dx = e.changedTouches[0].clientX - touchStart.current
            if (Math.abs(dx) > 55) step(dx < 0 ? 1 : -1)
          }}>
          <img key={image.src} className={'still ' + project.slug} src={image.full ?? image.src} alt={image.alt}
            style={{ backgroundImage: 'url("' + image.src + '")' }} />
          <figcaption aria-live="polite">{image.alt}</figcaption>
          <div className="viewer-tools">
            {count > 1 && <>
              <button className="circle" aria-label="Previous image" onClick={() => step(-1)}><Icon name="back" /></button>
              <span>{index + 1} / {count}</span>
              <button className="circle" aria-label="Next image" onClick={() => step(1)}><Icon name="arrow" /></button>
            </>}
            {image.full && <a href={image.full} target="_blank" rel="noreferrer">Open 5K <Icon name="diagonal" size={16} /></a>}
            {project === pingPan && <a href={steamUrl('gallery')} target="_blank" rel="noreferrer"><Icon name="steam" /> Buy on Steam</a>}
          </div>
        </figure>
      )}
    </dialog>
  )
}

export default function ProjectPage({ project }: { project: Project }) {
  const [selected, select] = useState(0)
  const [viewer, view] = useState<number | 'video' | null>(null)
  const index = projects.indexOf(project)
  const previous = projects[(index + projects.length - 1) % projects.length]
  const next = projects[(index + 1) % projects.length]
  const current = project.images[selected]

  return (
    <motion.main className="story" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.2, 0.75, 0.35, 1] }}>
      <a className="back" href="#work"><Icon name="back" /> All projects</a>
      <div className="story-lead">
        <div className="story-copy">
          <span className="eyebrow">{project.label}</span>
          <h1 tabIndex={-1}>{project.title}</h1>
          <p>{project.intro}</p>
          {project.video && <button className="action" onClick={() => view('video')}><Icon name="play" size={17} /> Watch trailer</button>}
          {project === pingPan && <a className="action" href={steamUrl('project')} target="_blank" rel="noreferrer">
            <Icon name="steam" /> Buy on Steam <Icon name="diagonal" size={17} />
          </a>}
          {project.link && <a className="action" href={project.link.href} target="_blank" rel="noreferrer">
            {project.link.label} <Icon name="diagonal" size={17} />
          </a>}
        </div>
        <div className={'gallery gallery-' + project.slug}>
          {!current || project.slug === 'tp-games' ? <ProjectVisual project={project} /> : (
            <>
              <button className="gallery-main" aria-label={'Enlarge screenshot. ' + current.alt} onClick={() => view(selected)}>
                <motion.img key={current.src} src={current.src} alt={current.alt} className={project.slug}
                  initial={{ opacity: 0.6 }} animate={{ opacity: 1 }} />
                <span className="circle"><Icon name="expand" size={17} /></span>
              </button>
              {project.images.length > 1 && (
                <div className="thumbnails">
                  {project.images.map((image, i) => (
                    <button key={image.src} aria-pressed={i === selected} aria-label={image.alt}
                      onClick={() => select(i)}>
                      <img src={image.src} alt="" />
                    </button>
                  ))}
                </div>
              )}
              {project === pingPan && <p className="preview-note">Preview of the next update</p>}
            </>
          )}
        </div>
      </div>
      <article className="reading">
        {project.sections.map(section => (
          <section key={section.id} id={section.id}>
            <h2>{section.title}</h2>
            <p>{section.text}</p>
            {section.code && <pre>{section.code}</pre>}
            {section.image && <img loading="lazy" src={section.image.src} alt={section.image.alt} />}
          </section>
        ))}
      </article>
      <nav className="pagination" aria-label="Browse projects">
        <a href={projectUrl(previous)}><Icon name="back" />{previous.title}</a>
        <a href={projectUrl(next)}>{next.title}<Icon name="arrow" /></a>
      </nav>
      {viewer !== null && <Viewer project={project} start={viewer} close={() => view(null)} />}
    </motion.main>
  )
}
