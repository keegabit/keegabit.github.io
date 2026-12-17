import { useEffect, useRef } from 'react'
import { dragImage } from './drag'

// A matching set of pre-rendered miniatures remains visible without WebGL.
const stills = ['silt', 'cup', 'dum-daw', 'hollowbrook', 'still-here', 'tape-machine']

export default function Orbit() {
  const layer = useRef<HTMLDivElement>(null)
  const distance = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = layer.current!
    const still = new AbortController()
    host.querySelectorAll('img').forEach(img => dragImage(img, still.signal))
    distance.current!.querySelectorAll('img').forEach(img => dragImage(img, still.signal))
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let current: AbortController | undefined
    function update() {
      current?.abort()
      if (!motion.matches) return
      const run = new AbortController()
      current = run
      void import('./orbitScene').then(({ mountOrbit }) => {
        if (!run.signal.aborted) return mountOrbit(host, run.signal)
      }).catch(() => run.abort())
    }
    update()
    motion.addEventListener('change', update)
    return () => {
      still.abort()
      current?.abort()
      motion.removeEventListener('change', update)
    }
  }, [])

  return <>
    <div className="distance" ref={distance} aria-hidden="true">
      {['ping-pan', 'vst-test-bench', 'model-cutter'].map(id =>
        <img key={id} draggable={false} src={'/projects/models/' + id + '.webp'} alt="" />)}
    </div>
    <div className="orbit" ref={layer} aria-hidden="true">
      {stills.map(id => <img key={id} draggable={false} src={'/projects/models/' + id + '.webp'} alt="" />)}
    </div>
  </>
}
