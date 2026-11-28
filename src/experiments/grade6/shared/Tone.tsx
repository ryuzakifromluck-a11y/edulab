/** A "listen" button that plays a short, quiet tone made in the browser. */
import { Volume2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '../../../components/ui/primitives'

const SECONDS = 1.2

export function ToneButton({ label, frequency, volume = 0.15, partials = [1], noise, disabled }: { label: string; frequency: number; volume?: number; partials?: number[]; noise?: boolean; disabled?: boolean }) {
  const audio = useRef<AudioContext | null>(null)
  useEffect(() => () => void audio.current?.close(), [])

  const play = () => {
    if (typeof AudioContext === 'undefined') return
    audio.current ??= new AudioContext()
    const ctx = audio.current
    const now = ctx.currentTime
    const gain = ctx.createGain()
    // Fade in and out so there are no clicks.
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.05)
    gain.gain.linearRampToValueAtTime(0, now + SECONDS)
    gain.connect(ctx.destination)
    if (noise) {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * SECONDS, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(gain)
      source.start(now)
      return
    }
    const total = partials.reduce((a, b) => a + b, 0)
    partials.forEach((strength, i) => {
      if (!strength) return
      const osc = ctx.createOscillator()
      const part = ctx.createGain()
      osc.frequency.value = frequency * (i + 1)
      part.gain.value = strength / total
      osc.connect(part)
      part.connect(gain)
      osc.start(now)
      osc.stop(now + SECONDS)
    })
  }

  return (
    <Button onClick={play} disabled={disabled}>
      <Volume2 className="h-4 w-4" aria-hidden />
      {label}
    </Button>
  )
}
