import { Droplet, Flame, FlameKindling, Pause, Play, RotateCcw, Scale, Trash2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DROPPER_ML, labRole, vesselCapacity } from '../../lib/chemistry/lab/labItems'
import { phOf } from '../../lib/chemistry/lab/mixture'
import { reagentFor, SPECIES, SPECIES_NAMES, type SpeciesId } from '../../lib/chemistry/lab/species'
import { pick } from '../../lib/chemistry/types'
import { balanceGross, heatingOf, itemOf, useVirtualLab, type InteractionResult, type LabObject } from '../../store/virtualLab'
import { formatConcentration } from '../lab/chemistryItemFormat'

const fmt = (v: number, digits: number, lang: string) => new Intl.NumberFormat(lang, { maximumFractionDigits: digits }).format(v)

const btn = 'inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#2ccfb5] disabled:opacity-40'

/** Details and actions for the selected object: contents, readings and what it can do. */
export function LabInspector({ obj, onResult }: { obj: LabObject; onResult: (r: InteractionResult) => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const lab = useVirtualLab.getState
  const objects = useVirtualLab((s) => s.objects)
  const item = itemOf(obj)
  if (!item) return null
  const role = labRole(item)
  const c = obj.contents
  const reagent = reagentFor(item.id)
  const heat = role === 'vessel' ? heatingOf(objects, obj) : null
  const capacity = role === 'dropper' ? DROPPER_ML : vesselCapacity(item)
  const pH = c ? phOf(c) : null

  const species = c
    ? (Object.entries(c.species) as [SpeciesId, number][])
        .filter(([, n]) => n > 1e-4)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
    : []

  const amountText = (id: SpeciesId, n: number) => {
    const def = SPECIES[id] as { phase: string; molarMass?: number }
    if (def.phase === 'aq' && c && c.volume > 0) return t('vlab.units.molL', { value: fmt(n / c.volume, 3, lang) })
    if (def.phase === 's' && def.molarMass) return t('vlab.units.g', { value: fmt((n * def.molarMass) / 1000, 3, lang) })
    return t('vlab.units.mmol', { value: fmt(n, 2, lang) })
  }

  return (
    <section aria-labelledby="vlab-inspector-title" className="pointer-events-auto w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/10 bg-[#121722]/95 p-3 text-white shadow-2xl backdrop-blur">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wider text-[#6be3cf] uppercase">{t(`vlab.roles.${role}`)}</p>
          <h3 id="vlab-inspector-title" className="truncate text-sm font-semibold">
            {pick(item.name, lang)}
          </h3>
          {(item.formula || item.concentration) && (
            <p className="text-xs text-white/60">
              {item.formula}
              {item.concentration && ` · ${formatConcentration(item.concentration, t, lang)}`}
            </p>
          )}
        </div>
        <button type="button" onClick={() => lab().select(null)} aria-label={t('vlab.inspector.close')} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      {c && (
        <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-lg bg-white/5 px-2 py-1.5">
            <dt className="text-white/50">{t('vlab.inspector.volume')}</dt>
            <dd className="font-semibold tabular-nums">
              {fmt(c.volume, 1, lang)}/{fmt(capacity, 0, lang)} mL
            </dd>
          </div>
          <div className="rounded-lg bg-white/5 px-2 py-1.5">
            <dt className="text-white/50">{t('vlab.inspector.temperature')}</dt>
            <dd className="font-semibold tabular-nums">{fmt(c.temperature, 1, lang)} °C</dd>
          </div>
          <div className="rounded-lg bg-white/5 px-2 py-1.5">
            <dt className="text-white/50">pH</dt>
            <dd className="font-semibold tabular-nums">{pH === null ? '—' : fmt(pH, 1, lang)}</dd>
          </div>
        </dl>
      )}

      {c && (
        <div className="mt-3">
          <h4 className="text-xs font-semibold text-white/70">{t('vlab.inspector.contents')}</h4>
          {species.length ? (
            <ul className="mt-1 flex flex-col gap-0.5 text-xs">
              {species.map(([id, n]) => (
                <li key={id} className="flex justify-between gap-2">
                  <span className="truncate">
                    <span className="font-medium">{SPECIES[id].label}</span>
                    {SPECIES_NAMES[id] && <span className="text-white/50"> · {pick(SPECIES_NAMES[id]!, lang)}</span>}
                  </span>
                  <span className="shrink-0 text-white/60 tabular-nums">{amountText(id, n)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-xs text-white/50">{c.volume > 0 ? t('vlab.inspector.water') : t('vlab.inspector.emptyVessel')}</p>
          )}
          {heat && <p className="mt-2 text-xs text-amber-300">{t('vlab.inspector.heating', { percent: Math.round(heat.strength * 100) })}</p>}
        </div>
      )}

      {reagent && <p className="mt-2 text-xs leading-snug text-white/60">{t(`vlab.inspector.reagentHint.${reagent.kind}`)}</p>}
      {role === 'matches' && <p className="mt-2 text-xs leading-snug text-white/60">{t('vlab.inspector.matchesHint')}</p>}
      {role === 'dropper' && <p className="mt-2 text-xs leading-snug text-white/60">{t('vlab.inspector.dropperHint')}</p>}
      {(role === 'thermometer' || role === 'ph-meter') && <p className="mt-2 text-xs leading-snug text-white/60">{t('vlab.inspector.probeHint')}</p>}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {role === 'heater' && (
          <button type="button" className={btn} onClick={() => lab().toggleLit(obj.key)}>
            {obj.lit ? <FlameKindling className="h-3.5 w-3.5" aria-hidden /> : <Flame className="h-3.5 w-3.5" aria-hidden />}
            {obj.lit ? t('vlab.inspector.extinguish') : t('vlab.inspector.light')}
          </button>
        )}
        {item.id === 'burette' && (
          <>
            <button type="button" className={btn} disabled={!c?.volume} onClick={() => onResult(lab().dispense(obj.key, 1))}>
              <Droplet className="h-3.5 w-3.5" aria-hidden />
              {t('vlab.inspector.dispense', { amount: fmt(1, 1, lang) })}
            </button>
            <button type="button" className={btn} disabled={!c?.volume} onClick={() => onResult(lab().dispense(obj.key, 0.1))}>
              <Droplet className="h-3 w-3" aria-hidden />
              {t('vlab.inspector.dispense', { amount: fmt(0.1, 1, lang) })}
            </button>
          </>
        )}
        {role === 'stopwatch' && (
          <>
            <button type="button" className={btn} onClick={() => lab().toggleWatch(obj.key)}>
              {obj.watch?.since != null ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}
              {obj.watch?.since != null ? t('vlab.inspector.stop') : t('vlab.inspector.start')}
            </button>
            <button type="button" className={btn} onClick={() => lab().resetWatch(obj.key)}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              {t('vlab.inspector.reset')}
            </button>
          </>
        )}
        {role === 'balance' && (
          <button
            type="button"
            className={btn}
            aria-pressed={!!obj.tare}
            onClick={() => lab().setTare(obj.key, obj.tare ? 0 : balanceGross(objects, obj))}
          >
            <Scale className="h-3.5 w-3.5" aria-hidden />
            {obj.tare ? t('vlab.inspector.untare') : t('vlab.inspector.tare')}
          </button>
        )}
        {c && (
          <button type="button" className={btn} disabled={!c.volume && !Object.keys(c.species).length} onClick={() => lab().empty(obj.key)}>
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
            {t('vlab.inspector.empty')}
          </button>
        )}
      </div>
    </section>
  )
}
