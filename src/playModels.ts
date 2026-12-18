import { Camera, GLTFLoader, Mesh, Program, Renderer, Transform, type GLTFProgram } from 'ogl'

// The four meshes use the original PropsV2 pivots, in centimeters.
async function mountModels(host: HTMLElement) {
  const canvas = host.querySelector('canvas')!
  const options = { alpha: true, antialias: true, powerPreference: 'low-power' } as const
  if (!canvas.getContext('webgl2', options) && !canvas.getContext('webgl', options)) return
  const renderer = new Renderer({ canvas, ...options })
  const gl = renderer.gl
  const model = await GLTFLoader.load(gl, '/projects/ping-pan/shot.glb')
  await Promise.all(model.images.map(async image => {
    if (image instanceof HTMLImageElement) {
      try { await image.decode() } finally { URL.revokeObjectURL(image.src) }
    }
  }))
  const scene = new Transform()
  const camera = new Camera(gl)
  camera.position.z = 12
  camera.orthographic({ left: -6, right: 6, top: 8/3, bottom: -8/3 })

  function prop(name: string, scale: number, pivot = 0) {
    const group = new Transform()
    group.rotation.reorder('XYZ')
    group.setParent(scene)
    group.scale.set(scale)
    const modelMesh = model.meshes.find(m => m.name === 'SM_' + name)!
    for (const primitive of modelMesh.primitives) {
      const mesh = new Mesh(gl, { geometry: primitive.geometry })
      const material = (primitive.program as GLTFProgram).gltfMaterial
      const map = material.baseColorTexture?.texture
      const glass = material.name === 'Glass'
      mesh.program = new Program(gl, {
        transparent: glass, depthWrite: !glass,
        uniforms: {
          tint: { value: material.baseColorFactor },
          paint: { value: map },
        },
        vertex: `
          attribute vec3 position, normal;
          attribute vec2 uv;
          uniform mat4 projectionMatrix, modelViewMatrix;
          uniform mat3 normalMatrix;
          varying vec3 face;
          varying vec2 texel;
          void main() {
            face = normalMatrix * normal;
            texel = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
          }`,
        fragment: `
          precision highp float;
          varying vec3 face;
          varying vec2 texel;
          uniform vec4 tint;
          uniform sampler2D paint;
          void main() {
            vec3 n = normalize(face);
            float light = dot(n, normalize(vec3(-.45,.82,.53)));
            float shade = .64 + .20 * step(-.12,light) + .18 * step(.46,light);
            vec3 color = pow(tint.rgb, vec3(.4545));
            ${map ? 'color *= texture2D(paint, texel).rgb;' : ''}
            vec3 ink = vec3(.09,.12,.20);
            vec3 lit = color * shade + .09 * step(.92,light);
            lit = mix(ink, lit, smoothstep(.05,.22,n.z));
            gl_FragColor = vec4(lit, ${glass ? '.24' : '1.'});
          }`,
      })
      mesh.position.y = -pivot
      mesh.setParent(group)
    }
    return group
  }

  const ball = prop('PingPongBall', .085)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const { signal } = listeners
  let pointer: PointerEvent | undefined
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') pointer = e
  }, { signal })
  const clear = () => { pointer = undefined }
  document.documentElement.addEventListener('pointerleave', clear, { signal })
  window.addEventListener('blur', clear, { signal })

  let fired = -10
  let frame = 0
  let last = 0
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  reduced.addEventListener('change', schedule, { signal })

  // Positions are the centers of the inverted pan bases, where the ball hits.
  const pans = [
    { id: 'pan', x: -2.02, y: -.96, yaw: 2.68 },
    { id: 'middle', x: .25, y: .12, yaw: -2.64 },
    { id: 'last', x: 2.49, y: -.83, yaw: 2.68 },
  ]
  const cup = { id: 'cup', mesh: prop('GoalCup', .112, 6.39), x: 4.82, y: -.46, pitch: .33, yaw: 0 }
  const path = [
    { x: -3.42, y: -.32, z: .7, time: 0 },
    ...pans.map(({ x, y }, i) => ({ x, y: y + .17, z: 0, time: .41 + i * .52 })),
    { x: cup.x, y: cup.y + .68, z: .23, time: 2.02 },
  ]
  const land = path[path.length - 1].time
  const duration = land + .55
  function fire() {
    const now = performance.now() / 1000
    if (now - fired < duration) return
    fired = now
    schedule()
  }

  const items = [
    { id: 'launcher', mesh: prop('Launcher', .085), x: -4.53, y: -.25, pitch: .24, yaw: 1.06 },
    ...pans.map(pan => ({ ...pan, mesh: prop('Pan', .059), pitch: Math.PI + .68 })),
    cup,
  ].map(base => {
    const button = host.querySelector<HTMLButtonElement>('button.' + base.id)!
    const item = { ...base, button, spin: -10, tilt: 0, turn: 0, bob: 0, dragging: false }
    if (base.id === 'launcher') {
      button.onclick = fire
      return item
    }
    let drag: PointerEvent | undefined
    let moved = false
    button.onpointerdown = e => {
      if (drag || e.button !== 0) return
      button.setPointerCapture(e.pointerId)
      drag = e
      moved = false
      item.dragging = true
    }
    button.onpointermove = e => {
      if (drag?.pointerId !== e.pointerId) return
      const dx = e.clientX - drag.clientX, dy = e.clientY - drag.clientY
      if (!moved && Math.hypot(dx, dy) < 4) return
      moved = true
      drag = e
      item.turn += dx * .035
      item.tilt += dy * .035
      schedule()
    }
    button.onlostpointercapture = () => {
      drag = undefined
      item.dragging = false
      if (reduced.matches) item.turn = item.tilt = 0
      schedule()
    }
    button.onclick = e => {
      if (e.detail && moved) return
      if (reduced.matches) item.turn += Math.PI / 4
      else item.spin = performance.now() / 1000
      schedule()
    }
    return item
  })

  function draw(now: number) {
    frame = 0
    const time = now / 1000
    const blend = reduced.matches ? 1 : 1 - Math.exp(-10 * (time - last))
    last = time
    const age = time - fired
    const active = age < duration
    const rect = host.getBoundingClientRect()
    // Lock the props into their aim pose for the four ballistic arcs.
    const aim = Math.min(1, age / .16, Math.max(0, (duration - age) / .18))
    const t = age - .16
    const kick = (start: number) => reduced.matches || t < start ? 0 :
      Math.sin(Math.min(1, (t - start) / .24) * Math.PI)
    items.forEach((item, i) => {
      const dx = pointer ? pointer.clientX - rect.left - rect.width * (.5 + item.x / 12) : 0
      const dy = pointer ? pointer.clientY - rect.top - rect.height / 2 : 0
      const influence = reduced.matches ? 0 : 1 / (100 + Math.hypot(dx, dy))
      if (!item.dragging && !reduced.matches) {
        item.turn += (dx * influence * .54 - item.turn) * blend
        item.tilt += (dy * influence * .32 - item.tilt) * blend
      }
      item.bob = reduced.matches ? 0 : Math.sin(time * 1.7 + i * 2)
      const spin = -2 * Math.PI * Math.max(0, 1 - (time - item.spin) / .85) ** 3
      const idle = 1 - aim
      const impact = kick(path[i].time)
      item.mesh.position.set(item.x - (i === 0 ? impact * .15 : 0),
        item.y + idle * item.bob * .13 - (i ? impact * .12 : 0), 0)
      item.mesh.rotation.set(
        item.pitch + idle * (item.tilt + item.bob * .06),
        item.yaw + idle * (item.turn + spin + item.bob * .12),
        idle * item.bob * .055 + impact * .08,
      )
    })

    ball.visible = t >= 0 && t < land + .13
    if (ball.visible) {
      if (t >= land) {
        ball.position.set(cup.x, cup.y + .68 - (t - land) * 7, .23)
      } else {
        const next = path.findIndex(point => point.time > t)
        const start = path[next - 1], end = path[next]
        const flight = end.time - start.time
        const u = (t - start.time) / flight
        // Constant gravity across all flights. Each bounce adds a new impulse.
        ball.position.set(
          start.x + (end.x - start.x) * u,
          start.y + (end.y - start.y) * u + 19 * flight * flight * u * (1 - u),
          start.z + (end.z - start.z) * u,
        )
      }
      ball.rotation.x = t * 12
    }
    renderer.render({ scene, camera })
    if (!reduced.matches || active) schedule()
  }
  // Keep canvas sizing in CSS so it follows the responsive illustration.
  const resize = new ResizeObserver(() => {
    const width = Math.round(host.clientWidth * Math.min(devicePixelRatio, 2))
    renderer.setSize(width, Math.round(width / 2.25))
    canvas.removeAttribute('style')
    schedule()
  })
  canvas.addEventListener('webglcontextlost', () => {
    listeners.abort()
    resize.disconnect()
    cancelAnimationFrame(frame)
    host.classList.remove('ready')
    for (const { button } of items) button.hidden = true
  })
  // A manual shot replaces the intro. Respect reduced motion for autoplay.
  const intro = window.setTimeout(() => {
    if (!reduced.matches && fired < 0) fire()
  }, 1000)
  signal.addEventListener('abort', () => clearTimeout(intro), { once: true })
  resize.observe(host)
  draw(performance.now())
  host.classList.add('ready')
  for (const { button } of items) button.hidden = false
}

void mountModels(document.querySelector<HTMLElement>('.shot')!).catch(() => {
  // Leave the pre-rendered models visible if the asset fails to load.
})
