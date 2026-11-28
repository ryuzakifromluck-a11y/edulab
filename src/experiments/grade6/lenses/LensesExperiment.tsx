import { ImageLab } from '../shared/ImageLab'

const KINDS = ['converging', 'diverging'] as const

export default function LensesExperiment() {
  return <ImageLab id="lenses" kinds={KINDS} mirror={false} />
}
