type Gesture = {
  move: (dx: number, dy: number) => void
  end: (vx: number, vy: number, cancelled: boolean) => void
}

// Leave taps alone. A real drag stays captured even when the pointer leaves
// the moving object, and its release mustn't also toggle the inspection view.
export function draggable(node: HTMLElement, signal: AbortSignal,
  pick: (down: PointerEvent) => (() => Gesture) | undefined) {
  let suppressClick = false
  node.addEventListener('click', e => {
    if (!suppressClick || !e.detail) return
    e.preventDefault()
    e.stopPropagation()
    suppressClick = false
  }, { capture: true, signal })
  node.addEventListener('pointerdown', down => {
    if (!down.isPrimary || down.button !== 0) return
    suppressClick = false
    const begin = pick(down)
    if (!begin) return
    const session = new AbortController()
    const options = { signal: session.signal }
    const id = down.pointerId
    node.setPointerCapture(id)
    let action: Gesture | undefined
    let last = down, vx = 0, vy = 0
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const dx = e.clientX - down.clientX, dy = e.clientY - down.clientY
      if (!action) {
        if (Math.hypot(dx, dy) < 5) return
        action = begin()
        node.classList.add('held')
        suppressClick = true
      }
      const factor = 1000 / Math.max(10, e.timeStamp - last.timeStamp)
      vx = vx * .5 + (e.clientX - last.clientX) * factor * .5
      vy = vy * .5 + (e.clientY - last.clientY) * factor * .5
      last = e
      action.move(dx, dy)
    }
    function finish(e?: PointerEvent) {
      if (e && e.pointerId !== id) return
      const cancelled = e?.type !== 'pointerup'
      if (!cancelled && e && (e.clientX !== last.clientX || e.clientY !== last.clientY)) move(e)
      session.abort()
      node.classList.remove('held')
      if (node.hasPointerCapture(id)) node.releasePointerCapture(id)
      if (!e || e.timeStamp - last.timeStamp > 85 || cancelled) vx = vy = 0
      action?.end(Math.max(-800, Math.min(800, vx)), Math.max(-800, Math.min(800, vy)), cancelled)
    }
    const cancel = () => finish()
    node.addEventListener('pointermove', move, options)
    node.addEventListener('pointerup', finish, options)
    node.addEventListener('pointercancel', finish, options)
    node.addEventListener('lostpointercapture', finish, options)
    window.addEventListener('blur', cancel, options)
    signal.addEventListener('abort', cancel, options)
  }, { signal })
}

// Static WebGL fallbacks and the small pre-rendered decorations.
export function dragImage(node: HTMLElement, signal: AbortSignal) {
  let x = 0, y = 0
  function grab() {
    const startX = x, startY = y
    node.style.animationPlayState = 'paused'
    return {
      move(dx: number, dy: number) {
        x = startX + dx
        y = startY + dy
        node.style.translate = x + 'px ' + y + 'px'
      },
      end() { node.style.animationPlayState = '' },
    }
  }
  draggable(node, signal, () => node.matches('.rendered .toy') ? undefined : grab)
}
