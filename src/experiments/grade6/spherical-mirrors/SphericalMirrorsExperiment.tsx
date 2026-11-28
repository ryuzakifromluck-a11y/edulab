import { ImageLab } from '../shared/ImageLab'

const KINDS = ['concave', 'convex'] as const

export default function SphericalMirrorsExperiment() {
  return <ImageLab id="spherical-mirrors" kinds={KINDS} mirror />
}
