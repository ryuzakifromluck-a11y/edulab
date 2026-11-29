/** The small interactive tasks of the Grade 7 chemistry lessons. */
import { clsx } from 'clsx'
import { ArrowRight, Check, ExternalLink, FlaskConical, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import type { Activity, QuizItem } from '../../data/grade7Chemistry/types'
import { UI } from '../../data/grade7Chemistry/ui'
import { Button, ButtonLink } from '../ui/primitives'
import { MetalTool, PhTool } from './acidTools'
import { BarsView } from './BarsView'
import { BodyTool } from './BodyTool'
import { AirTool, FireTool, FlameTool } from './airTools'
import { AtomBuilder, BalanceTool, FormulaBuilder, IsotopeTool, MassCalculator, MoleTool, Problems } from './chemistryTools'
import { RustLab, SeparationLab } from './labs'
import { mixedOrder } from './mixedOrder'
import { PeriodicTable } from './PeriodicTable'
import { CycleTool } from './waterTools'
import { useTri } from './useTri'

export function Panel({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface shadow-card">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}

const choiceClass = (state: 'idle' | 'right' | 'wrong') =>
  clsx(
    'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
    state === 'right' ? 'border-chemistry bg-chemistry-soft text-chemistry-ink' : state === 'wrong' ? 'border-warn bg-warn-soft text-warn' : 'border-line text-ink hover:border-brand/50',
  )

function Verdict({ ok, why }: { ok: boolean; why?: string }) {
  const s = useTri()
  return (
    <p role="status" className={clsx('mt-2 text-xs leading-relaxed', ok ? 'text-chemistry-ink' : 'text-warn')}>
      <b>{s(ok ? UI.right : UI.wrong)}</b> {why}
    </p>
  )
}

function SortTask({ activity }: { activity: Extract<Activity, { kind: 'sort' }> }) {
  const s = useTri()
  const [picked, setPicked] = useState<Record<number, number>>({})
  const correct = activity.items.filter((item, i) => picked[i] === item.group).length
  return (
    <Panel
      title={s(activity.title)}
      action={
        <div className="flex items-center gap-3 text-xs text-muted">
          <span aria-live="polite">
            {s(UI.score)}: {correct} / {activity.items.length}
          </span>
          <Button size="sm" variant="ghost" onClick={() => setPicked({})}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            {s(UI.retry)}
          </Button>
        </div>
      }
    >
      <ul className="grid gap-3 sm:grid-cols-2">
        {activity.items.map((item, i) => (
          <li key={i} className="rounded-xl border border-line p-3">
            <p className="text-sm font-medium text-ink">{s(item.text)}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={s(item.text)}>
              {activity.groups.map((group, g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={picked[i] === g}
                  onClick={() => setPicked((p) => ({ ...p, [i]: g }))}
                  className={choiceClass(picked[i] !== g ? 'idle' : g === item.group ? 'right' : 'wrong')}
                >
                  {s(group)}
                </button>
              ))}
            </div>
            {picked[i] !== undefined && <Verdict ok={picked[i] === item.group} why={item.why && s(item.why)} />}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function OrderTask({ activity }: { activity: Extract<Activity, { kind: 'order' }> }) {
  const s = useTri()
  const [done, setDone] = useState(0)
  const [miss, setMiss] = useState<number | null>(null)
  const n = activity.items.length
  const order = mixedOrder(n)
  return (
    <Panel
      title={s(activity.title)}
      action={
        <Button size="sm" variant="ghost" onClick={() => (setDone(0), setMiss(null))}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          {s(UI.retry)}
        </Button>
      }
    >
      <p className="text-sm text-muted" role="status">
        {done === n ? s(UI.orderDone) : s(UI.orderHint)}
      </p>
      <ol className="mt-3 flex flex-col gap-1.5">
        {activity.items.slice(0, done).map((item, i) => (
          <li key={i} className="flex gap-3 rounded-lg bg-chemistry-soft px-3 py-2 text-sm text-chemistry-ink">
            <b>{i + 1}.</b>
            <span>
              <b>{s(item.text)}</b> — {s(item.note)}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap gap-2">
        {order
          .filter((i) => i >= done)
          .map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                if (i === done) {
                  setDone(done + 1)
                  setMiss(null)
                } else setMiss(i)
              }}
              className={choiceClass(miss === i ? 'wrong' : 'idle')}
            >
              {s(activity.items[i].text)}
            </button>
          ))}
      </div>
    </Panel>
  )
}

const LAB_URL = '/vlab/chemical/virtuallab.html'

function LabTask({ activity }: { activity: Extract<Activity, { kind: 'lab' }> }) {
  const s = useTri()
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const frame = useRef<HTMLIFrameElement>(null)
  const [run, setRun] = useState(0)
  const src = `${LAB_URL}?${new URLSearchParams({ lang: i18n.language.slice(0, 2), moduleId: '9', ignoreBlock: 'true', preset: activity.preset })}`

  // The lab's "Saved experiments" button asks the page around it to show the list: that lives in the lab tab.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      if ((e.data as { type?: unknown } | null)?.type === 'edulab-vlab:open-saved') navigate('/chemistry/lab')
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [navigate])

  return (
    <Panel
      title={s(activity.title)}
      action={
        run > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" onClick={() => setRun((r) => r + 1)}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              {s(UI.restartLab)}
            </Button>
            <a href={src} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted hover:text-ink">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              {s(UI.lab)}
            </a>
          </div>
        )
      }
    >
      <h3 className="text-sm font-semibold text-ink">{s(UI.steps)}</h3>
      <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-sm leading-relaxed text-ink">
        {activity.steps.map((step, i) => (
          <li key={i}>{s(step)}</li>
        ))}
      </ol>
      <p className="mt-3 text-xs leading-relaxed text-muted">{s(UI.labHint)}</p>
      <div className="relative mt-4 h-[70dvh] min-h-[34rem] overflow-hidden rounded-xl border border-line bg-[#2b2f37]">
        {run === 0 ? (
          <div className="flex h-full items-center justify-center">
            <Button variant="primary" size="lg" onClick={() => setRun(1)}>
              <FlaskConical className="h-5 w-5" aria-hidden />
              {s(UI.startLab)}
            </Button>
          </div>
        ) : (
          <iframe key={run} ref={frame} src={src} title={s(activity.title)} className="absolute inset-0 h-full w-full border-0" allow="fullscreen" />
        )}
      </div>
    </Panel>
  )
}

export function ActivityView({ activity }: { activity: Activity }) {
  const s = useTri()
  switch (activity.kind) {
    case 'sort':
      return <SortTask activity={activity} />
    case 'order':
      return <OrderTask activity={activity} />
    case 'lab':
      // The anchor lets a library card open the lesson at this experiment, below the sticky header.
      return (
        <div id={activity.preset} className="scroll-mt-20">
          <LabTask activity={activity} />
        </div>
      )
    case 'separate':
      return (
        <Panel title={s(activity.title)}>
          <SeparationLab />
        </Panel>
      )
    case 'rust':
      return (
        <Panel title={s(activity.title)}>
          <RustLab />
        </Panel>
      )
    case 'atom':
      return (
        <Panel title={s(activity.title)}>
          <AtomBuilder targets={activity.targets} />
        </Panel>
      )
    case 'isotope':
      return (
        <Panel title={s(activity.title)}>
          <IsotopeTool />
        </Panel>
      )
    case 'formula':
      return (
        <Panel title={s(activity.title)}>
          <FormulaBuilder />
        </Panel>
      )
    case 'mass':
      return (
        <Panel title={s(activity.title)}>
          <MassCalculator formulas={activity.formulas} />
        </Panel>
      )
    case 'mole':
      return (
        <Panel title={s(activity.title)}>
          <MoleTool formulas={activity.formulas} />
        </Panel>
      )
    case 'balance':
      return (
        <Panel title={s(activity.title)}>
          <BalanceTool equations={activity.equations} />
        </Panel>
      )
    case 'table':
      return (
        <Panel title={s(activity.title)}>
          <PeriodicTable tasks={activity.tasks} />
        </Panel>
      )
    case 'air':
      return (
        <Panel title={s(activity.title)}>
          <AirTool />
        </Panel>
      )
    case 'fire':
      return (
        <Panel title={s(activity.title)}>
          <FireTool />
        </Panel>
      )
    case 'flame':
      return (
        <Panel title={s(activity.title)}>
          <FlameTool />
        </Panel>
      )
    case 'metals':
      return (
        <Panel title={s(activity.title)}>
          <MetalTool />
        </Panel>
      )
    case 'ph':
      return (
        <Panel title={s(activity.title)}>
          <PhTool />
        </Panel>
      )
    case 'cycle':
      return (
        <Panel title={s(activity.title)}>
          <CycleTool />
        </Panel>
      )
    case 'link':
      return (
        <div className="flex justify-start">
          <ButtonLink to={activity.to}>
            {s(activity.title)}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
      )
    case 'body':
      return (
        <Panel title={s(activity.title)}>
          <BodyTool />
        </Panel>
      )
    case 'bars':
      return (
        <Panel title={s(activity.title)}>
          <BarsView items={activity.items} note={activity.note} />
        </Panel>
      )
    case 'problems':
      return (
        <Panel title={s(activity.title)}>
          <Problems items={activity.items} />
        </Panel>
      )
  }
}

export function Quiz({ items }: { items: QuizItem[] }) {
  const s = useTri()
  const [picked, setPicked] = useState<Record<number, number>>({})
  const correct = items.filter((item, i) => picked[i] === item.correct).length
  return (
    <Panel
      title={s(UI.quiz)}
      action={
        <div className="flex items-center gap-3 text-xs text-muted">
          <span aria-live="polite">
            {s(UI.score)}: {correct} / {items.length}
          </span>
          <Button size="sm" variant="ghost" onClick={() => setPicked({})}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            {s(UI.retry)}
          </Button>
        </div>
      }
    >
      <ol className="flex flex-col gap-5">
        {items.map((item, i) => (
          <li key={i}>
            <p className="text-sm font-medium text-ink">
              {i + 1}. {s(item.question)}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.options.map((option, o) => {
                const state = picked[i] !== o ? 'idle' : o === item.correct ? 'right' : 'wrong'
                return (
                  <button key={o} type="button" aria-pressed={picked[i] === o} disabled={picked[i] !== undefined} onClick={() => setPicked((p) => ({ ...p, [i]: o }))} className={choiceClass(state)}>
                    {state === 'right' && <Check className="h-3.5 w-3.5" aria-hidden />}
                    {state === 'wrong' && <X className="h-3.5 w-3.5" aria-hidden />}
                    {s(option)}
                  </button>
                )
              })}
            </div>
            {picked[i] !== undefined && <Verdict ok={picked[i] === item.correct} why={s(item.why)} />}
          </li>
        ))}
      </ol>
    </Panel>
  )
}
