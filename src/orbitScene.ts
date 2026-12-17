import { Renderer, Camera, Transform } from 'ogl'
import { loadProps } from './propMaterial'
import { draggable } from './drag'

export async function mountOrbit(host: HTMLElement, signal: AbortSignal) {
  const canvas = document.createElement('canvas')
  const options = { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: 'low-power' } as const
  if (!canvas.getContext('webgl2', options) && !canvas.getContext('webgl', options)) return
  const renderer = new Renderer({ canvas, ...options, dpr: Math.min(devicePixelRatio, 1.25) })
  const gl = renderer.gl
  const camera = new Camera(gl, { far: 500 })
  camera.position.z = 250
  const scene = new Transform()
  let frame = 0
  let resize: ResizeObserver | undefined
  function stop() {
    cancelAnimationFrame(frame)
    resize?.disconnect()
    canvas.remove()
    host.classList.remove('moving')
    host.querySelectorAll('.grab').forEach(node => node.remove())
  }
  signal.addEventListener('abort', () => {
    stop()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }, { once: true })
  const { meshes, updateLight, program } = await loadProps(gl, 'keepsakes')
  if (signal.aborted) return

  // Shuffle once per visit. Keep a loose minimum gap between neighbours,
  // and reserve a spot near Ping Pan for its cup.
  const pool = meshes.filter(model => model.name !== 'cup')
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const other = pool[j]
    pool[j] = pool[i]
    pool[i] = other
  }
  pool.splice(2, 0, meshes.find(model => model.name === 'cup')!)
  const items = pool.map(({ name, primitives }, i) => {
    const mesh = primitives[0]
    mesh.program = program
    mesh.setParent(scene)
    const grab = document.createElement('span')
    grab.className = 'grab'
    grab.dataset.model = name
    host.append(grab)
    const cup = name === 'cup'
    const index = Math.floor(i / 2)
    const item = {
      mesh, grab, cup, slot: index + (i % 2 ? .74 : .44) + (Math.random() - .5) * (cup ? .12 : .48),
      depth: cup ? .98 : .54 + Math.random() * .53,
      phase: Math.random() * Math.PI * 2, rate: .17 + Math.random() * .29,
      inset: .31 + Math.random() * .38, side: i % 2, offset: 0,
      x: 0, y: 0, vx: 0, vy: 0, dragging: false, settling: false,
    }
    draggable(grab, signal, () => () => {
      const x = item.x, y = item.y
      item.dragging = true
      host.classList.add('moving')
      return {
        move(dx, dy) { item.x = x + dx; item.y = y + dy },
        end(vx, vy) {
          item.dragging = false
          item.settling = true
          item.side = Number(item.x > width / 2)
          item.offset = item.y - (item.slot * spacing - travel) - Math.sin(time * item.rate + item.phase) * 11
          item.vx = vx * .46
          item.vy = vy * .46
        },
      }
    })
    return item
  })
  const page = document.getElementById('top')!
  let width = 0, height = 0, gutter = 0, spacing = 0
  const layout = () => {
    gutter = (host.clientWidth - page.clientWidth) / 2
    if (width === host.clientWidth && height === host.clientHeight) return
    width = host.clientWidth
    height = host.clientHeight
    spacing = Math.max(208, height * .36)
    renderer.setSize(width, height)
    camera.orthographic({ left: 0, right: width, top: 0, bottom: -height })
    items.forEach(item => {
      const size = Math.min(158, Math.max(54, gutter * .84)) * item.depth
      item.mesh.scale.set(size / 4.9)
      item.grab.style.width = Math.max(32, size * .81) + 'px'
    })
  }
  resize = new ResizeObserver(layout)
  resize.observe(host)
  resize.observe(page)
  layout()
  let aim = 0, mouse = 0, last = performance.now(), time = 0
  let scroll = window.scrollY, travel = scroll * .32
  window.addEventListener('pointermove', e => { aim = e.clientX / width - .5 }, { passive: true, signal })

  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    const dt = Math.min(.05, (now - last) / 1000)
    last = now
    time += dt
    mouse += (aim - mouse) * (1 - Math.exp(-4 * dt))
    scroll += (window.scrollY - scroll) * (1 - Math.exp(-7 * dt))
    travel = scroll * .32 + time * 3
    updateLight(time)
    const loop = spacing * Math.ceil(items.length / 2)
    let moving = false
    for (const item of items) {
      const { mesh, grab, depth, phase, side, dragging } = item
      const wave = time * item.rate + phase
      if (!dragging) {
        item.vy *= Math.exp(-4 * dt)
        item.offset += item.vy * dt
        const position = item.slot * spacing + item.offset - travel + spacing
        item.y = ((position % loop + loop) % loop) - spacing + Math.sin(wave) * 11
        const inset = gutter * (item.inset + .105 * Math.sin(wave * .62)) + (width < 760 ? 6 : 0)
        const radius = mesh.scale.x * 1.95
        const center = Math.max(radius, Math.min(gutter - radius, inset - (side ? -1 : 1) * mouse * 14 * depth))
        const x = side ? width - center : center
        if (item.settling) {
          // Damped return to the nearer margin, keeping the new vertical position.
          item.vx += (x - item.x) * 38 * dt
          item.vx *= Math.exp(-10 * dt)
          item.x += item.vx * dt
          item.settling = Math.abs(item.x - x) > 1 || Math.abs(item.vx) > 8
        } else item.x = x
      }
      moving ||= dragging || item.settling
      mesh.visible = dragging || (item.y > -130 && item.y < height + 130 && !(item.cup && width <= 570))
      if (grab.hidden === mesh.visible) grab.hidden = !mesh.visible
      if (!mesh.visible) continue
      grab.style.transform = 'translate3d(' + item.x + 'px,' + item.y + 'px,0)'
      mesh.position.set(item.x, -item.y, dragging ? 125 : 0)
      mesh.rotation.set(.31 + .18 * Math.sin(wave), .59 * Math.sin(wave * .82) + mouse * .33,
        .27 * Math.cos(phase) + .22 * Math.sin(wave * .53))
    }
    host.classList.toggle('moving', moving)
    renderer.render({ scene, camera })
  }
  canvas.addEventListener('webglcontextlost', stop, { once: true, signal })
  host.append(canvas)
  frame = requestAnimationFrame(draw)
}
