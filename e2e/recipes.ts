import type { Page } from '@playwright/test'
import { expect } from './fixtures'
import { parametersPanel, pauseAndSettle, readReadings, t, type ControlAttempt } from './helpers'

/**
 * Experiment-specific "does a control change the readings?" checks, for labs where the generic
 * check (nudge each control and watch the readings) cannot work because the readings only exist
 * part-way through a procedure. Every other experiment uses the generic check.
 *
 * A recipe drives the lab the way a student would and returns the same attempt list.
 */
export const CONTROL_RECIPES: Partial<Record<string, (page: Page) => Promise<ControlAttempt[]>>> = {
  /**
   * DNA extraction is a step-by-step procedure (mash → lyse → filter → ethanol → spool). Before the
   * buffer is added every reading is 0 or "—", and changing any setting restarts the procedure,
   * so a setting can only show its effect on the next run. The check runs lysis twice (default
   * 60 s mash, about 8 s each), with two
   * detergent concentrations, and expects "Cells broken open" to differ.
   */
  'dna-extraction': async (page) => {
    const L = t.exp['dna-extraction']
    const panel = parametersPanel(page)
    const slider = (label: string) => panel.getByRole('slider', { name: label, exact: true })
    const stepButton = (label: string) => page.getByRole('button', { name: label, exact: true })

    const lyse = async () => {
      await stepButton(L.next.sample).click()
      await expect(stepButton(L.next.mashed)).toBeEnabled({ timeout: 20_000 })
      await stepButton(L.next.mashed).click()
      await expect(stepButton(L.next.lysed)).toBeEnabled({ timeout: 20_000 })
      // The step has finished; wait for the readings to show its final state.
      await pauseAndSettle(page)
      return readReadings(page)
    }

    const withDefaultDetergent = await lyse()

    await slider(L.p.detergent).focus()
    await slider(L.p.detergent).press('Home')
    const withoutDetergent = await lyse()

    const changed = withDefaultDetergent !== withoutDetergent
    const first = (r: string) => r.split(' | ')[0]
    return [{ control: `range: ${L.p.detergent} (two lysis runs: "${first(withDefaultDetergent)}" → "${first(withoutDetergent)}")`, readingsChanged: changed }]
  },
}
