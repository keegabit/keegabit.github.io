import { Camera, Renderer, Transform } from 'ogl'
import { loadProps } from './propMaterial'
import { looseParts } from './looseParts'

// Euler angles and parallax in CSS pixels for each named mesh.
const poses = {
  controller: [0.46, 0.18, -0.24, 24],
  tv: [0.24, -0.48, 0.18, 30],
  star: [0.34, -0.35, -0.26, -18],
  plus: [0.26, 0.39, -0.42, -20],
}

export async function mountScene(host: HTMLElement, signal: AbortSignal, close: () => void) {
  const canvas = document.createElement('canvas')
  const options = { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: 'low-power' } as const
  if (!canvas.getContext('webgl2', options) && !canvas.getContext('webgl', options)) return
  const renderer = new Renderer({ canvas, ...options, dpr: Math.min(1.5, devicePixelRatio) })
  const gl = renderer.gl
  const scene = new Transform()
  const camera = new Camera(gl, { far: 2000 })
  camera.position.z = 1000
  const dispose = () => {
    host.classList.remove('rendered')
    canvas.remove()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  signal.addEventListener('abort', dispose, { once: true })
  const { meshes, program, updateLight, highlight } = await loadProps(gl, 'playground')
  if (signal.aborted) return
  const pieces = Object.entries(poses).map(([id, [pitch, yaw, roll, depth]]) => {
    const group = new Transform()
    group.setParent(scene)
    group.rotation.reorder('ZYX')
    const element = host.querySelector<HTMLElement>('.' + (id === 'tv' ? 'heart' : id))!
    const parts = meshes.filter(m => m.name.split('-')[0] === id).map(({ primitives, name }) => {
      const mesh = primitives[0]
      mesh.program = program
      mesh.setParent(group)
      // Local disassembly vector stored in each Blender object's glTF extras.
      const { spread } = (mesh as typeof mesh & { extras: { spread: number[] } }).extras
      return { mesh, spread, name }
    })
    return { id, group, parts, element, pitch, yaw, roll, depth, x: 0, y: 0, size: 0, amount: 0 }
  })
  host.append(canvas)

  // CSS owns the breakpoints. Fit a single camera around the header.
  let parallax = 1
  const resize = () => {
    const width = host.clientWidth
    const height = host.clientHeight
    parallax = Math.min(width / 850, 1)
    const extended = !!host.querySelector('.loose')
    const margin = extended ? Math.ceil((innerWidth - width) / 2) : Math.ceil(width * .16)
    const bleed = extended ? 84 : Math.ceil(height * .17)
    const bottom = extended ? Math.max(innerHeight, height + bleed) : height + bleed
    renderer.setSize(width + 2 * margin, bottom + bleed)
    canvas.style.left = -margin + 'px'
    canvas.style.top = -bleed + 'px'
    camera.orthographic({ left: -margin, right: width + margin, top: bleed, bottom: -bottom })
    for (const p of pieces) {
      p.size = p.element.offsetWidth
      p.x = p.element.offsetLeft + p.size / 2
      p.y = -p.element.offsetTop - p.size / 2
    }
  }
  const sizes = new ResizeObserver(resize)
  sizes.observe(host)
  window.addEventListener('resize', resize, { signal })
  resize()
  const parts = looseParts(host, scene, camera, pieces, highlight, signal, close, resize)

  let x = 0, y = 0, targetX = 0, targetY = 0
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    targetX = event.clientX / innerWidth - .5
    targetY = event.clientY / innerHeight - .5
  }, { signal, passive: true })

  let frame = 0
  let last = 0
  let elapsed = 0
  function draw(now: number) {
    const dt = Math.min(50, now - last) / 1000
    last = now
    elapsed += dt
    const blend = 1 - Math.exp(-5 * dt)
    x += (targetX - x) * blend
    y += (targetY - y) * blend
    const active = host.dataset.active
    updateLight(elapsed)
    for (const [i, p] of pieces.entries()) {
      const wave = elapsed * (.77 + i * .06) + i * 1.7
      const open = active === p.id
      const wasOpening = p.amount < 1 && open
      p.amount = Math.max(0, Math.min(1, p.amount + dt * (open ? 1.45 : -2.25)))
      const t = p.amount * p.amount * (3 - 2 * p.amount)
      const idle = 1 - t
      const bob = Math.sin(wave) * idle
      const side = p.id === 'controller' ? 1 : -1
      // Keep the center anchored. A shallow turn reveals the gap in the case.
      p.group.scale.set(p.size / (p.id === 'controller' ? 5.8 : 5.5))
      p.group.position.set(
        p.x + x * p.depth * parallax * idle,
        p.y - y * p.depth * parallax * idle + bob * p.size * .04, 0)
      p.group.rotation.set(
        p.pitch + y * .2 * idle + bob * .05 + t * .14,
        p.yaw + (x * .25 + Math.sin(wave * .75) * .1) * idle + side * t * .17,
        p.roll + Math.cos(wave * .9) * .052 * idle)
      for (const { mesh, spread } of p.parts) {
        if (mesh.parent !== p.group) continue
        const [dx, dy, dz] = spread
        const u = Math.min(1, Math.max(0, (p.amount - .19 + Math.abs(dz) * .025) * 1.25))
        const distance = u * u * (3 - 2 * u)
        mesh.position.set(dx * distance * .19, dy * distance * .19, dz * distance * .14)
      }
      if (wasOpening && p.amount === 1) {
        p.group.updateMatrixWorld()
        parts.refresh(p)
      }
    }
    parts.drift(dt, elapsed)
    renderer.render({ scene, camera })
    if (!host.classList.contains('rendered')) host.classList.add('rendered')
    frame = requestAnimationFrame(draw)
  }

  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting && !signal.aborted) frame = requestAnimationFrame(draw)
  })
  visibility.observe(canvas)
  const stop = () => {
    cancelAnimationFrame(frame)
    visibility.disconnect()
    sizes.disconnect()
    host.classList.remove('rendered')
  }
  canvas.addEventListener('webglcontextlost', stop, { signal })
  signal.addEventListener('abort', stop, { once: true })
}
