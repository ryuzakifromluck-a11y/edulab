import { FolderOpen, Trash2, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

/**
 * Physics → Virtual Laboratory: the original physics laboratory (engine, equipment, sounds)
 * served from public/vlab-physics/ and shown in a same-site iframe under EduLab's header and tabs.
 *
 * The lab keeps saved experiments in this browser (localStorage, see the shim at the top of
 * public/vlab-physics/physics/virtuallab.html). A "Saved experiments" request from the lab asks this page to show
 * the list; picking one reloads the lab with that experiment.
 */

const LAB_URL = '/vlab-physics/physics/virtuallab.html'
const SAVES_KEY = 'edulab-vlab-physics-experiments-v1'
const OPEN_SAVED = 'edulab-vlab-physics:open-saved'

interface SavedExperiment {
  id: string
  name: string
  description?: string | null
  updateTime?: string
}

function readSaves(): SavedExperiment[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVES_KEY) ?? '[]') as unknown
    return Array.isArray(raw) ? raw.filter((e): e is SavedExperiment => !!e && typeof e.id === 'string' && typeof e.name === 'string') : []
  } catch {
    return []
  }
}

export default function PhysicsLab() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language.slice(0, 2)
  const frame = useRef<HTMLIFrameElement>(null)
  const [experimentId, setExperimentId] = useState<string | null>(null)
  const [listOpen, setListOpen] = useState(false)

  const params = new URLSearchParams({ lang, moduleId: '1', ignoreBlock: 'true' })
  if (experimentId) params.set('experimentId', experimentId)
  const src = `${LAB_URL}?${params}`

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      if ((e.data as { type?: unknown } | null)?.type === OPEN_SAVED) setListOpen(true)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <div className="relative h-[calc(100dvh-7.1rem)] min-h-[34rem] bg-[#2b2f37]">
      <iframe
        ref={frame}
        // Reloads the lab when the language or the opened experiment changes.
        key={src}
        src={src}
        title={t('vlab.title')}
        className="absolute inset-0 h-full w-full border-0"
        allow="fullscreen"
      />
      {listOpen && (
        <SavedList
          onClose={() => setListOpen(false)}
          onOpen={(id) => {
            setExperimentId(id)
            setListOpen(false)
          }}
        />
      )}
    </div>
  )
}

function SavedList({ onClose, onOpen }: { onClose: () => void; onOpen: (id: string) => void }) {
  const { t, i18n } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [saves, setSaves] = useState(readSaves)

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])

  const remove = (id: string) => {
    const next = saves.filter((s) => s.id !== id)
    try {
      localStorage.setItem(SAVES_KEY, JSON.stringify(readSaves().filter((s) => s.id !== id)))
    } catch {
      /* storage blocked: the list just stays as it was */
    }
    setSaves(next)
  }

  const date = (iso?: string) => {
    const d = iso ? new Date(iso) : null
    return d && !Number.isNaN(d.getTime()) ? d.toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }) : ''
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={onClose}
      className="m-auto w-[28rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/60"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 id={titleId} className="text-base font-semibold">
          {t('vlab.save.openTitle')}
        </h2>
        <button type="button" onClick={onClose} aria-label={t('vlab.save.close')} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto p-2">
        {saves.length ? (
          <ul className="flex flex-col">
            {saves.map((s) => (
              <li key={s.id} className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-surface-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  <p className="truncate text-xs text-muted">{[date(s.updateTime), s.description].filter(Boolean).join(' · ')}</p>
                </div>
                <button type="button" onClick={() => onOpen(s.id)} className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-2 text-xs hover:bg-surface">
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden />
                  {t('vlab.save.open')}
                </button>
                <button
                  type="button"
                  onClick={() => remove(s.id)}
                  aria-label={t('vlab.save.delete', { name: s.name })}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-2 py-6 text-center text-sm text-muted">{t('vlab.save.none')}</p>
        )}
      </div>
      <p className="border-t border-line px-4 py-2 text-xs text-muted">{t('vlab.save.local')}</p>
    </dialog>
  )
}
