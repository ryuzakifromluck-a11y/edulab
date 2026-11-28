import { lazy, Suspense, useEffect, type ComponentType, type LazyExoticComponent } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { PageLoader } from '../components/PageLoader'
import { findExperiment, type Subject } from '../data/experiments'
import NotFoundPage from './NotFoundPage'
import { ButtonLink, Container } from '../components/ui/primitives'
import { analytics } from '../services/analytics'

/** Each simulation (and three.js) is code-split and loaded on demand. */
const SIMULATIONS: Record<string, LazyExoticComponent<ComponentType>> = {
  'physics/pendulum': lazy(() => import('../experiments/pendulum/PendulumExperiment')),
  'physics/ohms-law': lazy(() => import('../experiments/ohm/OhmExperiment')),
  'physics/projectile-motion': lazy(() => import('../experiments/projectile/ProjectileExperiment')),
  'physics/newtons-laws': lazy(() => import('../experiments/newtonsLaws/NewtonsLawsExperiment')),
  'physics/energy-conservation': lazy(() => import('../experiments/energyConservation/EnergyConservationExperiment')),
  'physics/simple-harmonic-motion': lazy(() => import('../experiments/harmonicMotion/HarmonicMotionExperiment')),
  'physics/hookes-law': lazy(() => import('../experiments/hookesLaw/HookesLawExperiment')),
  'physics/electromagnetic-induction': lazy(() => import('../experiments/induction/InductionExperiment')),
  'physics/refraction-reflection': lazy(() => import('../experiments/optics/OpticsExperiment')),
  'physics/heat-transfer': lazy(() => import('../experiments/heatTransfer/HeatTransferExperiment')),
  'physics/zeeman-effect': lazy(() => import('../experiments/zeeman-effect/ZeemanEffectExperiment')),
  'physics/density-measurement': lazy(() => import('../experiments/density-measurement/DensityMeasurementExperiment')),
  'physics/joules-experiment': lazy(() => import('../experiments/joules-experiment/JoulesExperimentExperiment')),
  'physics/ballistic-pendulum': lazy(() => import('../experiments/ballistic-pendulum/BallisticPendulumExperiment')),
  'physics/rc-circuit-charging': lazy(() => import('../experiments/rc-circuit-charging/RcCircuitChargingExperiment')),
  'physics/rc-circuit-discharging': lazy(() => import('../experiments/rc-circuit-discharging/RcCircuitDischargingExperiment')),
  'physics/circuit-builder': lazy(() => import('../experiments/circuit-builder/CircuitBuilderExperiment')),
  'physics/archimedes-principle': lazy(() => import('../experiments/archimedes-principle/ArchimedesPrincipleExperiment')),
  // Grade 6 (6-sinf)
  'physics/diffusion-liquids': lazy(() => import('../experiments/grade6/diffusion-liquids/DiffusionExperiment')),
  'physics/mass-balance': lazy(() => import('../experiments/grade6/mass-balance/MassBalanceExperiment')),
  'physics/solid-density': lazy(() => import('../experiments/grade6/solid-density/SolidDensityExperiment')),
  'physics/force-dynamometer': lazy(() => import('../experiments/grade6/force-dynamometer/DynamometerExperiment')),
  'physics/archimedes-force': lazy(() => import('../experiments/grade6/archimedes-force/ArchimedesForceExperiment')),
  'physics/lever-equilibrium': lazy(() => import('../experiments/grade6/lever-equilibrium/LeverExperiment')),
  'physics/temperature-thermometer': lazy(() => import('../experiments/grade6/temperature-thermometer/ThermometerExperiment')),
  'physics/plane-mirror-reflection': lazy(() => import('../experiments/grade6/plane-mirror-reflection/PlaneMirrorExperiment')),
  'physics/prism-spectrum': lazy(() => import('../experiments/grade6/prism-spectrum/PrismExperiment')),
  'physics/molecule-size': lazy(() => import('../experiments/grade6/molecule-size/MoleculeSizeExperiment')),
  'physics/molecular-motion': lazy(() => import('../experiments/grade6/molecular-motion/MolecularMotionExperiment')),
  'physics/brownian-motion': lazy(() => import('../experiments/grade6/brownian-motion/BrownianExperiment')),
  'physics/diffusion-media': lazy(() => import('../experiments/grade6/diffusion-media/DiffusionMediaExperiment')),
  'physics/states-of-matter': lazy(() => import('../experiments/grade6/states-of-matter/StatesExperiment')),
  'physics/trajectory': lazy(() => import('../experiments/grade6/trajectory/TrajectoryExperiment')),
  'physics/distance-time-speed': lazy(() => import('../experiments/grade6/distance-time-speed/SpeedExperiment')),
  'physics/uniform-motion': lazy(() => import('../experiments/grade6/uniform-motion/UniformMotionExperiment')),
  'physics/pressure-area': lazy(() => import('../experiments/grade6/pressure-area/PressureAreaExperiment')),
  'physics/pascal-law': lazy(() => import('../experiments/grade6/pascal-law/PascalExperiment')),
  'physics/liquid-pressure': lazy(() => import('../experiments/grade6/liquid-pressure/LiquidPressureExperiment')),
  'physics/communicating-vessels': lazy(() => import('../experiments/grade6/communicating-vessels/VesselsExperiment')),
  'physics/atmospheric-pressure': lazy(() => import('../experiments/grade6/atmospheric-pressure/AtmosphereExperiment')),
  'physics/mechanical-work': lazy(() => import('../experiments/grade6/mechanical-work/WorkExperiment')),
  'physics/potential-kinetic-energy': lazy(() => import('../experiments/grade6/potential-kinetic-energy/EnergyExperiment')),
  'physics/mechanical-power': lazy(() => import('../experiments/grade6/mechanical-power/PowerExperiment')),
  'physics/centre-of-mass': lazy(() => import('../experiments/grade6/centre-of-mass/CentreOfMassExperiment')),
  'physics/equilibrium-types': lazy(() => import('../experiments/grade6/equilibrium-types/EquilibriumTypesExperiment')),
  'physics/pulleys': lazy(() => import('../experiments/grade6/pulleys/PulleysExperiment')),
  'physics/inclined-plane': lazy(() => import('../experiments/grade6/inclined-plane/InclinedPlaneExperiment')),
  'physics/golden-rule': lazy(() => import('../experiments/grade6/golden-rule/GoldenRuleExperiment')),
  'physics/machine-efficiency': lazy(() => import('../experiments/grade6/machine-efficiency/EfficiencyExperiment')),
  'physics/heat-sources': lazy(() => import('../experiments/grade6/heat-sources/HeatSourcesExperiment')),
  'physics/thermal-expansion': lazy(() => import('../experiments/grade6/thermal-expansion/ExpansionExperiment')),
  'physics/heat-conduction': lazy(() => import('../experiments/grade6/heat-conduction/ConductionExperiment')),
  'physics/convection': lazy(() => import('../experiments/grade6/convection/ConvectionExperiment')),
  'physics/heat-radiation': lazy(() => import('../experiments/grade6/heat-radiation/RadiationExperiment')),
  'physics/electrification': lazy(() => import('../experiments/grade6/electrification/ElectrificationExperiment')),
  'physics/electric-charges': lazy(() => import('../experiments/grade6/electric-charges/ChargesExperiment')),
  'physics/current-sources': lazy(() => import('../experiments/grade6/current-sources/SourcesExperiment')),
  'physics/simple-circuit': lazy(() => import('../experiments/grade6/simple-circuit/SimpleCircuitExperiment')),
  'physics/energy-saving': lazy(() => import('../experiments/grade6/energy-saving/EnergySavingExperiment')),
  'physics/light-sources': lazy(() => import('../experiments/grade6/light-sources/LightSourcesExperiment')),
  'physics/light-straight-line': lazy(() => import('../experiments/grade6/light-straight-line/StraightLineExperiment')),
  'physics/shadows': lazy(() => import('../experiments/grade6/shadows/ShadowsExperiment')),
  'physics/eclipses': lazy(() => import('../experiments/grade6/eclipses/EclipsesExperiment')),
  'physics/light-reflection': lazy(() => import('../experiments/grade6/light-reflection/LightReflectionExperiment')),
  'physics/light-refraction': lazy(() => import('../experiments/grade6/light-refraction/LightRefractionExperiment')),
  'physics/spherical-mirrors': lazy(() => import('../experiments/grade6/spherical-mirrors/SphericalMirrorsExperiment')),
  'physics/lenses': lazy(() => import('../experiments/grade6/lenses/LensesExperiment')),
  'physics/rainbow': lazy(() => import('../experiments/grade6/rainbow/RainbowExperiment')),
  'physics/sound-sources': lazy(() => import('../experiments/grade6/sound-sources/SoundSourcesExperiment')),
  'physics/sound-propagation': lazy(() => import('../experiments/grade6/sound-propagation/SoundPropagationExperiment')),
  'physics/sound-pitch-loudness': lazy(() => import('../experiments/grade6/sound-pitch-loudness/PitchLoudnessExperiment')),
  'physics/echo': lazy(() => import('../experiments/grade6/echo/EchoExperiment')),
  'physics/music-noise': lazy(() => import('../experiments/grade6/music-noise/MusicNoiseExperiment')),
  'chemistry/titration': lazy(() => import('../experiments/titration/TitrationExperiment')),
  'chemistry/exo-endo': lazy(() => import('../experiments/exoEndo/ExoEndoExperiment')),
  'chemistry/solubility': lazy(() => import('../experiments/solubility/SolubilityExperiment')),
  'chemistry/ph-indicators': lazy(() => import('../experiments/phIndicators/PhIndicatorsExperiment')),
  'chemistry/dilution': lazy(() => import('../experiments/dilution/DilutionExperiment')),
  'chemistry/chemical-equilibrium': lazy(() => import('../experiments/equilibrium/EquilibriumExperiment')),
  'chemistry/reaction-rate': lazy(() => import('../experiments/reactionRate/ReactionRateExperiment')),
  'chemistry/diels-alder-reaction': lazy(() => import('../experiments/diels-alder-reaction/DielsAlderReactionExperiment')),
  'chemistry/synthesis-of-aspirin': lazy(() => import('../experiments/synthesis-of-aspirin/SynthesisOfAspirinExperiment')),
  'chemistry/weak-base-strong-acid-titration': lazy(() => import('../experiments/weak-base-strong-acid-titration/WeakBaseStrongAcidTitrationExperiment')),
  'chemistry/flame-test': lazy(() => import('../experiments/flame-test/FlameTestExperiment')),
  'chemistry/gc-ms-analysis': lazy(() => import('../experiments/gc-ms-analysis/GcMsAnalysisExperiment')),
  'chemistry/sodium-water': lazy(() => import('../experiments/sodium-water/SodiumWaterExperiment')),
  'chemistry/electrolysis-water': lazy(() => import('../experiments/electrolysis-water/ElectrolysisExperiment')),
  'biology/dna-extraction': lazy(() => import('../experiments/dna-extraction/DnaExtractionExperiment')),
  'biology/pcr': lazy(() => import('../experiments/pcr/PcrExperiment')),
  'biology/gel-electrophoresis': lazy(() => import('../experiments/gel-electrophoresis/GelElectrophoresisExperiment')),
}

export default function ExperimentRoute({ subject }: { subject: Subject }) {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const experiment = findExperiment(subject, id)
  const Sim = experiment ? SIMULATIONS[`${subject}/${id}`] : undefined
  // One session per opened simulation; planned and unknown pages are not counted.
  useEffect(() => {
    if (Sim) analytics.trackExperimentVisit?.(subject, id)
  }, [Sim, subject, id])
  if (!experiment) return <NotFoundPage />
  if (!Sim) {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{t(`catalog.${id}.title`)}</h1>
        <p className="mt-3 text-muted">{t('library.inDevelopmentLong')}</p>
        <ButtonLink to={`/${subject}`} variant="primary" className="mt-8">
          {t('library.backTo', { subject: t(`nav.${subject}`) })}
        </ButtonLink>
      </Container>
    )
  }
  return (
    <Suspense fallback={<PageLoader label={t('common.loadingExperiment')} />}>
      <Sim />
    </Suspense>
  )
}
