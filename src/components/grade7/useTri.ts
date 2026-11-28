import { useTranslation } from 'react-i18next'
import { tri, type Tri } from '../../data/grade7Chemistry/types'

/** Picks the current language from an [en, uz, ru] text. */
export function useTri() {
  const { i18n } = useTranslation()
  return (text: Tri) => tri(text, i18n.language)
}
