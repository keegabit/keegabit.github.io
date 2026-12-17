import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MotionConfig, motion } from 'motion/react'
import { Icon, Socials } from './Icons'
import Playground from './Playground'
import Orbit from './Orbit'
import ProjectCard, { FeaturedProjects } from './ProjectCard'
import ProjectPage, { Viewer } from './ProjectPage'
import { categories, moreProjects, projects, spaceColony, type Category } from './projects'
import './App.css'

function ThemeSwitch() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('keegabit-theme') === 'dark' }
    catch { return false }
  })
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--page').trim())
    try { localStorage.setItem('keegabit-theme', dark ? 'dark' : 'light') }
    catch { /* Theme changes still work with storage disabled. */ }
  }, [dark])
  return (
    <button className="theme circle" onClick={() => setDark(!dark)}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
      <Icon name="moon" size={19} />
      <Icon name="sun" size={19} />
    </button>
  )
}

function Header() {
  return (
    <header>
      <a className="brand" href="#top" aria-label="keegabit.dev home">
        <span className="keycap">K</span>
        <span>keegabit<span className="suffix">.dev</span></span>
      </a>
      <nav aria-label="Main">
        <a href="#work">Projects</a>
        <a href="#about">About</a>
        <Socials />
        <ThemeSwitch />
      </nav>
    </header>
  )
}

function Intro() {
  return (
    <section className="intro" aria-label="Introduction">
      <Playground />
      <div className="greeting">
        <h1>Hi, I’m <span>Keegan<svg viewBox="0 0 305 23" aria-hidden="true" preserveAspectRatio="none">
          <path d="M4 19Q112 -6 275 10T290 14Q158 5 6 22Q-3 22 4 19" fill="currentColor" />
        </svg></span></h1>
        <p>I make games and audio engineering tools. <small>Currently at <Icon name="openai" size={16} /> OpenAI</small></p>
      </div>
    </section>
  )
}

function Portfolio({ category, setCategory }: { category: Category; setCategory: (value: Category) => void }) {
  const [watching, watch] = useState(false)
  const results = moreProjects.filter(item => category === 'All' || item.category === category)
  return (
    <main>
      <Intro />
      <FeaturedProjects onWatch={() => watch(true)} />
      <section className="collection" aria-labelledby="more-title">
        <div className="collection-bar">
          <h2 id="more-title">More projects</h2>
          <div className="tabs" role="group" aria-label="Filter more projects">
            {categories.map(item => (
              <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>
                {item === category && <motion.span className="selected-tab" layoutId="filter"
                  transition={{ type: 'spring', stiffness: 390, damping: 31 }} />}
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="grid">
          {results.map(item => <ProjectCard key={item.slug} project={item} />)}
        </div>
      </section>
      <section className="about" id="about">
        <div className="photo">
          <img src="/projects/keegan.webp" alt="Keegan lining up a shot at a pool table" width="600" height="600" loading="lazy" />
        </div>
        <div id="links">
          <h2>Hey, I’m Keegan.</h2>
          <p>I work at OpenAI. Outside work I make games, build synths, and take old PlayStation games apart to see how they work.</p>
          <p>If you’ve got a particularly ridiculous way to beat a Ping Pan level, send it to me <a href="https://x.com/keegabit" target="_blank" rel="noreferrer">on X</a>.</p>
          <Socials />
        </div>
      </section>
      {watching && <Viewer project={spaceColony} start="video" close={() => watch(false)} />}
    </main>
  )
}

function App() {
  const [hash, setHash] = useState(window.location.hash)
  const [category, setCategory] = useState<Category>('All')
  const [, slug, section] = hash.match(/^#\/projects\/([^/]+)(?:\/([^/]+))?/) ?? []
  const landing = window.location.pathname.replace(/\/index\.html$|\/$/, '') === '/ping-pan'
  const project = projects.find(item => item.slug === (landing && !hash ? 'ping-pan' : slug))
  const lastHomeY = useRef<number | null>(null)
  const fromProject = useRef(false)

  useEffect(() => {
    const old = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      history.scrollRestoration = old
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  useLayoutEffect(() => {
    document.title = project ? project.title + ' · keegabit.dev' : 'Keegan · Games and audio tools · keegabit.dev'
    if (project) {
      if (section && document.getElementById(section)) {
        document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' })
        document.querySelector('h1')?.focus({ preventScroll: true })
      }
    } else if (fromProject.current || hash) {
      if (lastHomeY.current !== null && (!hash || hash === '#work')) {
        window.scrollTo({ top: lastHomeY.current, behavior: 'instant' })
      } else {
        document.getElementById(hash.slice(1) || 'top')?.scrollIntoView({
          behavior: fromProject.current ? 'instant' : 'auto',
        })
      }
      lastHomeY.current = null
    }
    fromProject.current = Boolean(project)
  }, [project, section, hash])

  return (
    <MotionConfig reducedMotion="user">
      <div className="sky" aria-hidden="true">
        <div className="night-sky" />
        <i /><i /><i />
      </div>
      <Orbit />
      <div className="shell" id="top" onClick={event => {
        if (!project && (event.target as Element).closest('a[href^="#/projects/"]')) {
          lastHomeY.current = window.scrollY
        }
      }}>
        <Header />
        {project ? <ProjectPage key={project.slug} project={project} /> :
          <Portfolio category={category} setCategory={setCategory} />}
        <footer>
          <span>© {new Date().getFullYear()} Keegan</span>
          <a href="#top">Back to top <Icon name="arrow" size={17} /></a>
        </footer>
      </div>
    </MotionConfig>
  )
}

export default App
