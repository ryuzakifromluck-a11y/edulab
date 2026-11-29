import { ChevronDown, GraduationCap } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Subject } from '../../data/experiments'
import { gradeCount, gradeLessons, gradePath, gradesFor, type Grade } from '../../data/grades'
import { SUBJECT_STYLE } from '../ui/subjectStyle'
import { clsx } from 'clsx'

/** Time to move the mouse from the tab into the menu before it closes, ms. */
const CLOSE_DELAY = 160

interface Props {
  subject: Subject
  ref: Ref<HTMLButtonElement>
  id: string
  panelId: string
  selected: boolean
  /** The grade whose page is open, if any. */
  current?: Grade
  className: string
}

/**
 * The "Grade" tab: pointing at it (or clicking, tapping or pressing ↓) shows the subject's
 * grades in order, so a grade is chosen from the menu rather than by opening the tab first.
 */
export function GradeMenuTab({ subject, ref, id, panelId, selected, current, className }: Props) {
  const { t } = useTranslation()
  const style = SUBJECT_STYLE[subject]
  const grades = gradesFor(subject)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(undefined)
  const panel = useRef<HTMLDivElement>(null)
  const pointer = useRef('mouse')

  const stop = () => window.clearTimeout(timer.current)
  const show = () => {
    stop()
    setOpen(true)
  }
  const hide = () => {
    stop()
    setOpen(false)
  }
  useEffect(() => stop, [])

  // On a phone the tabs can sit at the bottom of the screen: bring a tapped-open menu into view.
  useEffect(() => {
    if (open && pointer.current === 'touch') panel.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [open])

  // A tap or click anywhere else closes the menu.
  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const links = () => [...(root.current?.querySelectorAll<HTMLAnchorElement>('a[data-grade]') ?? [])]

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault()
      hide()
      root.current?.querySelector<HTMLButtonElement>('[role=tab]')?.focus()
      return
    }
    const inMenu = (e.target as HTMLElement).hasAttribute('data-grade')
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      show()
      // Wait for the menu to become visible before focusing inside it.
      requestAnimationFrame(() => {
        const items = links()
        const i = items.indexOf(document.activeElement as HTMLAnchorElement)
        const step = e.key === 'ArrowDown' ? 1 : -1
        items[i < 0 ? grades.indexOf(current ?? grades[0]) : (i + step + items.length) % items.length]?.focus()
      })
      return
    }
    // Inside the menu, the other arrows must not switch tabs.
    if (inMenu && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) e.stopPropagation()
  }

  return (
    <div
      ref={root}
      role="presentation"
      className="flex md:relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return
        stop()
        timer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY)
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) hide()
      }}
      onKeyDown={onKeyDown}
    >
      <button
        ref={ref}
        type="button"
        role="tab"
        id={id}
        aria-selected={selected}
        aria-controls={selected ? panelId : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        tabIndex={selected ? 0 : -1}
        onPointerDown={(e) => (pointer.current = e.pointerType)}
        onClick={(e) => {
          // With a mouse the menu is already open from hovering; a tap or Enter opens and closes it.
          if (e.detail > 0 && pointer.current === 'mouse') show()
          else setOpen((o) => !o)
        }}
        className={className}
      >
        <GraduationCap className="h-4 w-4" aria-hidden />
        {t('subject.tabs.grade')}
        <ChevronDown className={clsx('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>

      {/* The top padding bridges the gap, so the menu stays open while the mouse moves into it.
          On phones it spans the screen; from tablet width it hangs under the tab.
          One short row, so it fits below the tabs even before the page is scrolled. */}
      <div
        ref={panel}
        className={clsx(
          'absolute top-full right-4 left-4 z-30 pt-2 duration-150 md:right-auto md:left-0 md:w-[36rem]',
          open ? 'visible translate-y-0 opacity-100 transition-[opacity,translate]' : 'invisible -translate-y-1 opacity-0 transition-[opacity,translate,visibility]',
        )}
      >
        <div className="rounded-2xl border border-line bg-surface p-3 shadow-2xl">
          <p className="px-1 pb-2 text-xs font-semibold tracking-wide text-muted uppercase">{t('grades.choose')}</p>
          <ul aria-label={t('grades.choose')} className={clsx('grid grid-cols-3 gap-2', grades.length === 5 ? 'md:grid-cols-5' : 'md:grid-cols-6')}>
            {grades.map((grade) => {
              const lessons = gradeLessons(subject, grade)
              const experiments = gradeCount(subject, grade)
              const count = lessons || experiments
              const here = grade === current
              return (
                <li key={grade}>
                  <Link
                    to={gradePath(subject, grade)}
                    data-grade={grade}
                    aria-current={here ? 'page' : undefined}
                    onClick={hide}
                    className={clsx(
                      'flex h-full flex-col items-center gap-1.5 rounded-xl border px-1 py-2.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-brand',
                      here ? style.chipActive : count ? clsx('border-line', style.hoverBorder) : 'border-dashed border-line hover:bg-surface-2',
                    )}
                  >
                    <span
                      className={clsx(
                        'tabular inline-flex h-10 w-10 items-center justify-center rounded-lg text-lg font-bold',
                        here ? clsx('bg-surface', style.ink) : count ? style.chip : 'bg-surface-2 text-muted',
                      )}
                    >
                      {grade}
                    </span>
                    <span>
                      <span className={clsx('block text-xs font-semibold', count ? 'text-ink' : 'text-muted')}>{t('grades.name', { n: grade })}</span>
                      <span className={clsx('block text-[11px] leading-tight', count ? style.ink : 'text-muted')}>{count ? t(lessons ? 'grades.lessons' : 'grades.count', { total: count }) : t('grades.soon')}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
