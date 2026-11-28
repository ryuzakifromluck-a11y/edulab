import { useEffect, useRef } from 'react'
import { EFFECTS, type EffectId } from '../../lib/chemistry/reactionCatalog'
import { useReducedMotion } from '../../lib/hooks'

/**
 * Plays a reaction effect (flame, bubbles, smoke…) on a 2D canvas. White effects can be tinted:
 * the colour is laid over the drawn pixels only, so precipitate or smoke takes the reaction's
 * colour. With reduced motion a single still frame is shown.
 */
export function EffectCanvas({ effect, color, className }: { effect: EffectId; color?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  const fx = EFFECTS[effect]

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const { w, h } = fx.px
    const paint = (frame: number) => {
      ctx.save()
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      fx.draw(ctx, w, h, frame, fx.frameCount)
      ctx.restore()
      if (color) {
        ctx.save()
        ctx.globalCompositeOperation = 'source-atop'
        ctx.globalAlpha = 0.75
        ctx.fillStyle = color
        ctx.fillRect(0, 0, w, h)
        ctx.restore()
      }
    }
    if (reduced) {
      paint(Math.floor(fx.frameCount / 2))
      return
    }
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      paint(Math.floor(((now - start) / 1000) * fx.fps) % fx.frameCount)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [fx, color, reduced])

  return <canvas ref={ref} width={fx.px.w} height={fx.px.h} aria-hidden className={className} style={{ mixBlendMode: fx.additive ? 'screen' : undefined }} />
}
