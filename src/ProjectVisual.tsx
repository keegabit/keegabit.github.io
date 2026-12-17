import type { Project } from './projects'

export default function ProjectVisual({ project }: { project: Project }) {
  const image = project.images[0]
  return (
    <div className={'art art-' + project.slug} aria-hidden="true">
      {image ? (
        <img src={image.src} alt="" decoding="async" loading="lazy" />
      ) : (
        <div className="disc">
          <span>{project.title}</span>
          <small>{project.label}</small>
        </div>
      )}
    </div>
  )
}
