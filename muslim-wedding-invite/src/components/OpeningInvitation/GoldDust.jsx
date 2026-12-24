import { useEffect, useImperativeHandle, useRef } from 'react'

// All golden particles share one canvas: far cheaper on phones than animating DOM nodes.
// Parents call ref.current.burst({ x, y, count, power, spread }) with viewport coordinates.

function createSprite() {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 64
  const context = sprite.getContext('2d')
  const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  glow.addColorStop(0, 'rgba(255, 249, 222, 1)')
  glow.addColorStop(0.16, 'rgba(255, 224, 146, 0.95)')
  glow.addColorStop(0.38, 'rgba(222, 172, 82, 0.3)')
  glow.addColorStop(1, 'rgba(212, 175, 98, 0)')
  context.fillStyle = glow
  context.fillRect(0, 0, 64, 64)
  return sprite
}

const between = (min, max) => min + Math.random() * (max - min)

export default function GoldDust({ ref, still = false }) {
  const canvasRef = useRef(null)
  const sparksRef = useRef([])

  useImperativeHandle(ref, () => ({
    burst({ x, y, count, power = 160, spread = 8 }) {
      if (still) return
      for (let index = 0; index < count; index += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = power * Math.sqrt(between(0.02, 1))
        sparksRef.current.push({
          x: x + Math.cos(angle) * spread * Math.random(),
          y: y + Math.sin(angle) * spread * Math.random(),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: between(4, 13),
          age: 0,
          life: between(1.1, 3),
          twinkle: between(0, 6),
        })
      }
    },
  }), [still])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    const sprite = createSprite()
    let width = 0
    let height = 0
    let frame = 0
    let previous = performance.now()

    const dust = Array.from({ length: window.innerWidth < 680 ? 34 : 64 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() < 0.14 ? between(16, 26) : between(4, 11),
      speed: between(0.006, 0.02),
      phase: between(0, 6.3),
      alpha: between(0.25, 0.8),
    }))

    function draw(now) {
      const delta = Math.min((now - previous) / 1000, 0.05)
      const time = now / 1000
      previous = now
      context.clearRect(0, 0, width, height)
      context.globalCompositeOperation = 'lighter'

      dust.forEach((mote) => {
        mote.y -= mote.speed * delta
        if (mote.y < -0.04) mote.y = 1.04
        const x = mote.x * width + Math.sin(time * 0.35 + mote.phase) * 16
        context.globalAlpha = mote.alpha * (0.6 + 0.4 * Math.sin(time * 1.3 + mote.phase))
        context.drawImage(sprite, x - mote.size / 2, mote.y * height - mote.size / 2, mote.size, mote.size)
      })

      const drag = Math.exp(-2.1 * delta)
      sparksRef.current = sparksRef.current.filter((spark) => {
        spark.age += delta
        if (spark.age >= spark.life) return false
        // Slow swirl plus a little lift, like the dust in the reference
        const swirl = 0.9 * delta
        const vx = spark.vx * drag - spark.vy * swirl
        spark.vy = spark.vy * drag + spark.vx * swirl - 7 * delta
        spark.vx = vx
        spark.x += spark.vx * delta
        spark.y += spark.vy * delta
        const fade = 1 - spark.age / spark.life
        context.globalAlpha = Math.min(1, fade * 1.7) * (0.72 + 0.28 * Math.sin(time * 9 + spark.twinkle))
        const size = spark.size * (0.55 + fade * 0.45)
        context.drawImage(sprite, spark.x - size / 2, spark.y - size / 2, size, size)
        return true
      })

      if (!still) frame = requestAnimationFrame(draw)
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (still) draw(performance.now())
    }

    // Rest while the canvas is scrolled off screen, and pick up again when it returns
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && !still) {
        previous = performance.now()
        frame = requestAnimationFrame(draw)
      }
    })

    resize()
    observer.observe(canvas)
    window.addEventListener('resize', resize)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [still])

  return <canvas ref={canvasRef} className="oi-dust" aria-hidden="true" />
}
