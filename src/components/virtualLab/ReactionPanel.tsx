import { clsx } from 'clsx'
import { ChevronDown, ChevronUp, FlaskConical, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CHEMISTRY_ITEM_BY_ID } from '../../data/chemistryItems'
import { RULE_BY_ID, type RuleModel } from '../../lib/chemistry/lab/rules'
import { reagentFor, type SolidSource } from '../../lib/chemistry/lab/species'
import { pick } from '../../lib/chemistry/types'
import { useVirtualLab, type LogEntry } from '../../store/virtualLab'

/** Flame-test colours by the flame colour used in species.ts. */
const FLAME_COLOR: Record<string, string> = {
  '#ffb51e': 'yellow',
  '#b07cf0': 'lilac',
  '#ff6a2a': 'brickRed',
  '#ff1f3d': 'crimson',
  '#e3263b': 'crimson',
  '#3fd18a': 'blueGreen',
  '#b6e05a': 'appleGreen',
}

interface Shown {
  title: string
  equation: string | null
  observation: string
  explanation: string
  model: RuleModel
}

function useDescribe() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (entry: LogEntry): Shown | null => {
    if (entry.ruleId === 'flame-test') {
      const item = CHEMISTRY_ITEM_BY_ID[entry.itemId]
      const flame = (reagentFor(entry.itemId) as SolidSource | null)?.flame
      if (!item || !flame) return null
      const color = t(`vlab.flame.colors.${FLAME_COLOR[flame] ?? 'yellow'}`)
      return {
        title: t('vlab.flame.title', { name: pick(item.name, lang) }),
        equation: null,
        observation: t('vlab.flame.observation', { color }),
        explanation: t('vlab.flame.explanation'),
        model: 'textbook',
      }
    }
    const rule = RULE_BY_ID[entry.ruleId]
    if (!rule) return null
    return { title: pick(rule.title, lang), equation: rule.equation === '—' ? null : rule.equation, observation: pick(rule.observation, lang), explanation: pick(rule.explanation, lang), model: rule.model }
  }
}

export function ModelBadge({ model }: { model: RuleModel }) {
  const { t } = useTranslation()
  return (
    <span
      title={t(`vlab.model.${model}Hint`)}
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
        model === 'textbook' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-amber-400/15 text-amber-300',
      )}
    >
      {model === 'textbook' ? <FlaskConical className="h-3 w-3" aria-hidden /> : <Sparkles className="h-3 w-3" aria-hidden />}
      {t(`vlab.model.${model}`)}
    </span>
  )
}

/**
 * The latest observation on the bench: what happened, the equation, why, and whether it is a
 * textbook reaction modelled with stoichiometry or only a visual demonstration. Expands into the
 * full history of the session.
 */
export function ReactionPanel() {
  const { t, i18n } = useTranslation()
  const log = useVirtualLab((s) => s.log)
  const dismiss = useVirtualLab((s) => s.dismissLog)
  const [history, setHistory] = useState(false)
  const describe = useDescribe()
  const latest = log[0]
  const shown = latest ? describe(latest) : null

  return (
    <section aria-label={t('vlab.reaction.label')} aria-live="polite" className="pointer-events-auto w-[26rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-white/10 bg-[#121722]/95 text-white shadow-2xl backdrop-blur">
      {shown ? (
        <div className="p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <ModelBadge model={shown.model} />
              <h3 className="mt-1 text-sm font-semibold">{shown.title}</h3>
            </div>
            <button type="button" onClick={dismiss} aria-label={t('vlab.reaction.dismiss')} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
          {shown.equation && <p className="mt-2 rounded-lg bg-black/30 px-2 py-1.5 font-mono text-[13px] text-[#6be3cf]">{shown.equation}</p>}
          <p className="mt-2 text-xs leading-relaxed">
            <span className="font-semibold text-white/70">{t('vlab.reaction.observation')} </span>
            {shown.observation}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-white/75">
            <span className="font-semibold text-white/70">{t('vlab.reaction.why')} </span>
            {shown.explanation}
          </p>
        </div>
      ) : (
        <p className="p-3 text-xs leading-relaxed text-white/60">{t('vlab.reaction.none')}</p>
      )}
      {log.length > 1 && (
        <div className="border-t border-white/10">
          <button type="button" onClick={() => setHistory((h) => !h)} aria-expanded={history} className="flex w-full items-center justify-between px-3 py-2 text-xs font-medium text-white/70 hover:text-white">
            {t('vlab.reaction.history', { count: log.length })}
            {history ? <ChevronDown className="h-4 w-4" aria-hidden /> : <ChevronUp className="h-4 w-4" aria-hidden />}
          </button>
          {history && (
            <ol className="max-h-48 overflow-y-auto px-3 pb-3 text-xs">
              {log.map((e) => {
                const d = describe(e)
                return d ? (
                  <li key={e.id} className="flex items-baseline justify-between gap-2 border-t border-white/5 py-1.5 first:border-0">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{d.title}</span>
                      {d.equation && <span className="block truncate font-mono text-[11px] text-white/50">{d.equation}</span>}
                    </span>
                    <time className="shrink-0 text-white/40 tabular-nums" dateTime={new Date(e.time).toISOString()}>
                      {new Date(e.time).toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </time>
                  </li>
                ) : null
              })}
            </ol>
          )}
        </div>
      )}
    </section>
  )
}
