import { Raycast, Transform, type Mesh, type Camera } from 'ogl'
import { draggable } from './drag'

type Device = {
  group: Transform
  element: HTMLElement
  parts: { mesh: Mesh, name: string }[]
}

type Part = {
  mesh: Mesh
  home: Transform
  pivot: Transform
  handle: HTMLElement
  size: number
  phase: number
  scale: number
  vx: number
  vy: number
  held: boolean
  side: number
}

export function looseParts(host: HTMLElement, scene: Transform, camera: Camera, devices: Device[],
  highlight: { value: number }, signal: AbortSignal, close: () => void, resize: () => void) {
  const reset = host.querySelector<HTMLButtonElement>('.restore')!
  const canvas = host.querySelector('canvas')!
  const ray = new Raycast()
  const loose = new Set<Part>()
  let hovered: Mesh | undefined
  let pointer: PointerEvent | undefined

  // Pick the frontmost triangle, including the small controls on top of the shell.
  function pick(e: PointerEvent, device: Device) {
    const rect = canvas.getBoundingClientRect()
    ray.castMouse(camera, [
      (e.clientX - rect.left) * 2 / rect.width - 1,
      1 - (e.clientY - rect.top) * 2 / rect.height,
    ])
    const attached = device.parts.filter(p => p.mesh.parent === device.group)
    const [first] = ray.intersectMeshes(attached.map(p => p.mesh), {
      cullFace: false, includeNormal: false, includeUV: false,
    })
    return attached.find(p => p.mesh === first)
  }

  function restore(part: Part) {
    const { mesh, home, pivot, handle } = part
    mesh.setParent(home)
    mesh.position.set(0)
    pivot.setParent(null)
    handle.remove()
    loose.delete(part)
    if (!loose.size) {
      reset.hidden = true
      resize()
    }
  }

  function drag(part: Part, fresh: boolean) {
    const { pivot, home } = part
    const x = pivot.position.x, y = pivot.position.y
    part.held = true
    pivot.position.z = 440
    return {
      move(dx: number, dy: number) {
        pivot.position.x = x + dx
        pivot.position.y = y - dy
      },
      end(vx: number, vy: number, cancelled: boolean) {
        part.held = false
        pivot.position.z = 210
        const dx = pivot.position.x - home.position.x
        const dy = pivot.position.y - home.position.y
        if ((fresh && cancelled) || (!fresh && !cancelled && Math.hypot(dx, dy) < home.scale.x * 2.4)) {
          restore(part)
          return
        }
        part.side = pivot.position.x < host.clientWidth / 2 ? -1 : 1
        part.vx = vx * .35
        part.vy = -vy * .35
      },
    }
  }

  for (const device of devices) {
    const { element, group } = device
    if (device.parts.length > 1) element.title = 'Drag a part to take it off'
    for (const { mesh } of device.parts) {
      mesh.onBeforeRender(() => { highlight.value = hovered === mesh ? .52 : 0 })
    }
    element.addEventListener('pointermove', e => {
      if (e.buttons || e.pointerType !== 'mouse') return
      pointer = e
      hovered = pick(e, device)?.mesh
    }, { signal })
    element.addEventListener('pointerleave', () => { pointer = hovered = undefined }, { signal })
    draggable(element, signal, down => {
      const target = pick(down, device)
      if (!target) return
      return () => {
        close()
        pointer = hovered = undefined
        const { mesh, name } = target
        // Blender exports all parts relative to the device origin. Pivot the
        // loose piece around its own centre without changing its screen pose.
        const { center, radius } = mesh.geometry.bounds
        const pivot = new Transform()
        pivot.position.copy(center).applyMatrix4(mesh.worldMatrix)
        pivot.rotation.reorder('ZYX')
        pivot.rotation.copy(group.rotation)
        pivot.scale.copy(group.scale)
        pivot.setParent(scene)
        mesh.setParent(pivot)
        mesh.position.copy(center).negate()

        const handle = document.createElement('span')
        handle.className = 'loose'
        handle.dataset.part = name
        host.append(handle)
        const scale = group.scale.x
        const part: Part = {
          mesh, pivot, home: group, handle, scale, size: radius * 2 * scale,
          phase: Math.random() * Math.PI * 2, held: true, side: -1, vx: 0, vy: 0,
        }
        loose.add(part)
        draggable(handle, signal, () => () => drag(part, false))
        reset.hidden = false
        if (loose.size === 1) resize()
        return drag(part, true)
      }
    })
  }

  const restoreAll = () => {
    loose.forEach(restore)
    close()
  }
  reset.addEventListener('click', restoreAll, { signal })
  signal.addEventListener('abort', () => {
    devices.forEach(device => device.element.removeAttribute('title'))
    loose.forEach(part => part.handle.remove())
    reset.hidden = true
  }, { once: true })

  function drift(dt: number, time: number) {
    if (!loose.size) return
    const width = host.clientWidth, gutter = (document.documentElement.clientWidth - width) / 2
    const height = Math.max(host.clientHeight, innerHeight - 75)
    for (const part of loose) {
      const { pivot, phase, size } = part
      const pos = pivot.position
      if (!part.held) {
        // Carry the throw, then coast out of the reading area. Small buttons
        // stay legible and the larger case halves recede into the margins.
        const scale = Math.max(.42, Math.min(2, Math.max(22, Math.min(106, gutter * .8, size)) / size))
        pivot.scale.set(pivot.scale.x + (part.scale * scale - pivot.scale.x) * (1 - Math.exp(-3 * dt)))
        const edge = Math.max(16, gutter * (.46 + Math.sin(time * .4 + phase) * .15))
        const target = part.side < 0 ? edge - gutter : width + gutter - edge
        part.vx *= Math.exp(-2.6 * dt)
        part.vy *= Math.exp(-2.6 * dt)
        pos.x += part.vx * dt + (target - pos.x) * (1 - Math.exp(-1.15 * dt))
        const limit = Math.min(Math.max(20, gutter * .5), size * scale * .38 + 4) - gutter
        pos.x = Math.max(limit, Math.min(width - limit, pos.x))
        pos.y += (part.vy - 8 + 6 * Math.sin(time * .71 + phase)) * dt
        pos.y = Math.min(60, pos.y)
        if (pos.y < -height - 65) pos.y = 60
        pivot.rotation.z += dt * (.24 + .18 * Math.sin(phase)) * part.side
        pivot.rotation.y += dt * .31
      }
    }
    // Two throws toward the same margin should stay individually reachable.
    // Separate along the drift axis so pieces don't get pushed off screen.
    const targets = Array.from(loose, ({ pivot, held, size, scale, handle }) => ({
      pos: pivot.position, held, handle, diameter: Math.max(28, size * pivot.scale.x / scale * .78),
    }))
    for (const [i, a] of targets.entries()) {
      for (let j = 0; j < i; j++) {
        const b = targets[j]
        const dx = Math.abs(a.pos.x - b.pos.x)
        const dy = a.pos.y - b.pos.y
        const gap = (a.diameter + b.diameter) * .5 + 12
        if (dx >= gap || Math.abs(dy) >= gap) continue
        const overlap = Math.sqrt(gap * gap - dx * dx) - Math.abs(dy)
        if (overlap <= 0) continue
        const push = Math.sign(dy || 1) * overlap * (1 - Math.exp(-12 * dt))
        if (!a.held) a.pos.y += push * .5
        if (!b.held) b.pos.y -= push * .5
      }
    }
    for (const { pos, handle, diameter } of targets) {
      handle.style.transform = 'translate3d(' + pos.x + 'px,' + -pos.y + 'px,0) scale(' + diameter / 32 + ')'
    }
  }
  return {
    drift,
    refresh(device: Device) {
      if (pointer) hovered = pick(pointer, device)?.mesh
    },
  }
}
