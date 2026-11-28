import { FolderOpen, Save, Trash2, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { announce } from '../../lib/announce'
import { deleteSave, listSaves, saveLab, useVirtualLab, type SavedLab } from '../../store/virtualLab'

/**
 * Save the current bench under a name, or open / delete a saved one. Saves stay in this browser
 * (localStorage), like the rest of a student's progress.
 */
export function SaveDialog({ mode, onClose }: { mode: 'save' | 'open'; onClose: () => void }) {
  const { t, i18n } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [saves, setSaves] = useState<SavedLab[]>(() => listSaves())
  const [name, setName] = useState(() => useVirtualLab.getState().name || t('vlab.save.defaultName', { n: listSaves().length + 1 }))
  const objects = useVirtualLab((s) => s.objects)
  const load = useVirtualLab((s) => s.load)

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    const saved = saveLab(name, objects)
    if (saved) useVirtualLab.getState().setName(saved.name)
    announce(saved ? t('vlab.save.saved', { name: saved.name }) : t('vlab.save.failed'), saved ? 'polite' : 'assertive')
    if (saved) onClose()
  }

  const open = (s: SavedLab) => {
    load(s.objects, s.name)
    announce(t('vlab.save.opened', { name: s.name }))
    onClose()
  }

  const date = (ms: number) => new Date(ms).toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={onClose}
      className="m-auto w-[28rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-white/10 bg-[#151b26] p-0 text-white shadow-2xl backdrop:bg-black/60"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <h2 id={titleId} className="text-base font-semibold">
          {mode === 'save' ? t('vlab.save.title') : t('vlab.save.openTitle')}
        </h2>
        <button type="button" onClick={onClose} aria-label={t('vlab.save.close')} className="grid h-8 w-8 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {mode === 'save' && (
        <form onSubmit={submit} className="flex flex-col gap-2 border-b border-white/10 p-4">
          <label className="text-xs font-medium text-white/70" htmlFor={`${titleId}-name`}>
            {t('vlab.save.name')}
          </label>
          <div className="flex gap-2">
            <input
              id={`${titleId}-name`}
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              className="h-9 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0f131b] px-3 text-sm focus:border-[#2ccfb5] focus:outline-none"
              autoFocus
            />
            <button type="submit" disabled={!name.trim() || !objects.length} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2ccfb5] px-3 text-sm font-semibold text-[#0b1f1c] disabled:opacity-40">
              <Save className="h-4 w-4" aria-hidden />
              {t('vlab.save.save')}
            </button>
          </div>
          {!objects.length && <p className="text-xs text-amber-300">{t('vlab.save.nothing')}</p>}
          <p className="text-xs text-white/50">{t('vlab.save.local')}</p>
        </form>
      )}
      <div className="max-h-80 overflow-y-auto p-2">
        {saves.length ? (
          <ul className="flex flex-col">
            {saves.map((s) => (
              <li key={s.id} className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-white/5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  <p className="text-xs text-white/50">
                    {date(s.savedAt)} · {t('vlab.save.objects', { count: s.objects.length })}
                  </p>
                </div>
                <button type="button" onClick={() => open(s)} className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 px-2 text-xs hover:bg-white/10">
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden />
                  {t('vlab.save.open')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteSave(s.id)
                    setSaves(listSaves())
                  }}
                  aria-label={t('vlab.save.delete', { name: s.name })}
                  className="grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/10 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-2 py-6 text-center text-sm text-white/50">{t('vlab.save.none')}</p>
        )}
      </div>
    </dialog>
  )
}
