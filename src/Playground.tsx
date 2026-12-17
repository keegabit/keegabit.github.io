import { useEffect, useRef, useState } from 'react'
import { dragImage } from './drag'

const devices = [
  { id: 'controller', name: 'PS2 controller', slot: 'controller' },
  { id: 'tv', name: 'Motel TV', slot: 'heart' },
]

export default function Playground() {
  const scene = useRef<HTMLDivElement>(null)
  const [active, inspect] = useState('')
  const [hover, setHover] = useState('')
  const expanded = active || hover

  useEffect(() => {
    const node = scene.current!
    const images = new AbortController()
    node.querySelectorAll<HTMLElement>('.mobile-cup, .toy').forEach(el => dragImage(el, images.signal))
    const close = () => { inspect(''); setHover('') }
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let controller: AbortController | undefined
    function update() {
      controller?.abort()
      if (!motion.matches) return
      const session = new AbortController()
      controller = session
      void import('./playgroundScene').then(({ mountScene }) => {
        if (!session.signal.aborted) return mountScene(node, session.signal, close)
      }).catch(() => session.abort())
    }
    update()
    motion.addEventListener('change', update)
    return () => {
      images.abort()
      motion.removeEventListener('change', update)
      controller?.abort()
    }
  }, [])

  useEffect(() => {
    if (!expanded) return
    const close = () => { inspect(''); setHover('') }
    const dismiss = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', dismiss)
    window.addEventListener('scroll', close, { once: true })
    return () => {
      window.removeEventListener('keydown', dismiss)
      window.removeEventListener('scroll', close)
    }
  }, [expanded])

  return (
    <div className="playground" ref={scene} data-active={expanded}>
      {devices.map(({ id, name, slot }) => (
        <button key={id} className={'toy ' + slot}
          aria-label={'Show parts of ' + name} aria-pressed={expanded === id}
          onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(id) }}
          onPointerLeave={e => {
            if (e.pointerType === 'mouse') {
              setHover('')
              inspect('')
            }
          }}
          onBlur={() => inspect('')}
          onClick={() => {
            setHover('')
            inspect(active === id ? '' : id)
          }}>
          <img src={'/projects/' + slot + '.webp'} alt="" />
          {expanded === id && <img className="exploded" src={'/projects/' + id + '-open.webp'} alt="" />}
        </button>
      ))}
      {['star', 'plus'].map(name => (
        <img key={name} className={'toy ' + name} src={'/projects/' + name + '.webp'} alt="" />
      ))}
      <img className="mobile-cup" src="/projects/models/cup.webp" draggable={false} alt="" />
      <button type="button" className="restore" hidden>Reset parts</button>
      <i className="sparkle" /><i className="sparkle" /><i className="sparkle" />
      <i className="bubble" /><i className="bubble" /><i className="bubble" />
    </div>
  )
}
