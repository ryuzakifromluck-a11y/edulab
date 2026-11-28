import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

/**
 * A flat instrument scale (ticks and numbers) drawn once to a canvas texture: used by the
 * dynamometer, thermometer and measuring cylinder models. Numbers are evenly spaced between
 * `pad` from both ends; `minor` small ticks sit between two numbers.
 */
export function ScalePlate({
  width,
  height,
  labels,
  minor,
  fromTop = false,
  pad = 0.06,
  background = '#f4efe0',
  ink = '#1b2233',
  position,
  rotation,
  align = 'left',
}: {
  width: number
  height: number
  /** Numbers from the start of the scale to its end. */
  labels: string[]
  minor: number
  /** The scale starts at the top (dynamometer) instead of the bottom. */
  fromTop?: boolean
  /** Fraction of the height left free at each end. */
  pad?: number
  background?: string | null
  ink?: string
  position?: [number, number, number]
  rotation?: [number, number, number]
  /** Ticks on the left edge (numbers to their right) or on the right edge. */
  align?: 'left' | 'right'
}) {
  const key = `${labels.join(',')}|${minor}|${fromTop}|${pad}|${background}|${ink}|${align}|${width}|${height}`
  const texture = useMemo(() => {
    const W = 192
    const H = Math.round((W * height) / width)
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')!
    if (background) {
      ctx.fillStyle = background
      ctx.fillRect(0, 0, W, H)
    }
    ctx.strokeStyle = ink
    ctx.fillStyle = ink
    const top = H * pad
    const bottom = H * (1 - pad)
    const majors = labels.length - 1
    const steps = Math.max(1, majors * minor)
    const fontPx = Math.max(16, Math.min(40, (bottom - top) / Math.max(1, majors) * 0.55))
    ctx.font = `600 ${fontPx}px sans-serif`
    ctx.textBaseline = 'middle'
    for (let i = 0; i <= steps; i++) {
      const f = i / steps
      const y = fromTop ? top + f * (bottom - top) : bottom - f * (bottom - top)
      const major = i % minor === 0
      const half = minor % 2 === 0 && i % (minor / 2) === 0 && !major
      const len = major ? W * 0.32 : half ? W * 0.22 : W * 0.14
      ctx.lineWidth = major ? 4 : 2
      ctx.beginPath()
      if (align === 'left') {
        ctx.moveTo(0, y)
        ctx.lineTo(len, y)
      } else {
        ctx.moveTo(W, y)
        ctx.lineTo(W - len, y)
      }
      ctx.stroke()
      if (major) {
        const text = labels[i / minor]
        ctx.textAlign = align === 'left' ? 'left' : 'right'
        ctx.fillText(text, align === 'left' ? W * 0.38 : W * 0.62, y)
      }
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return tex
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={texture} transparent={!background} roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  )
}

/** Fraction of the scale's length (0 at its start) for a value between `min` and `max`, accounting for `pad`. */
export const scaleFraction = (value: number, min: number, max: number) => (value - min) / (max - min)
