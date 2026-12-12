#!/usr/bin/env node
/**
 * Turns Playwright's JSON report (e2e-results/results.json) into a Markdown summary:
 * totals, one row per experiment (3D scene, 2D fallback, controls) and the other browser tests.
 *
 *   node scripts/e2e-summary.mjs [path/to/results.json]
 *
 * Prints to stdout; in GitHub Actions it is also appended to the job summary.
 */
import { appendFileSync, existsSync, readFileSync } from 'node:fs'

const file = process.argv[2] || 'e2e-results/results.json'
if (!existsSync(file)) {
  console.error(`No Playwright JSON report at ${file}. Run \`npm run test:e2e\` first.`)
  process.exit(1)
}
const report = JSON.parse(readFileSync(file, 'utf8'))

/** Flattens suites into { file, describe, title, status, annotations }. */
function collect(suite, path = [], out = []) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const results = test.results ?? []
      const annotations = [...(test.annotations ?? []), ...results.flatMap((r) => r.annotations ?? [])]
      out.push({ path, title: spec.title, status: test.status, annotations, error: results.at(-1)?.error?.message })
    }
  }
  for (const child of suite.suites ?? []) collect(child, [...path, child.title], out)
  return out
}
const tests = report.suites.flatMap((s) => collect(s))

const ICON = { expected: '✅', unexpected: '❌', flaky: '⚠️ flaky', skipped: '⏭️' }
const icon = (t) => (t ? ICON[t.status] ?? t.status : '–')

const experimentRows = new Map()
const others = []
for (const t of tests) {
  const describe = t.path.find((p) => /^(physics|chemistry|biology)\//.test(p))
  if (!describe) {
    others.push(t)
    continue
  }
  const row = experimentRows.get(describe) ?? {}
  if (t.title.includes('3D')) row.scene = t
  else if (t.title.includes('2D')) row.fallback = t
  else if (t.title.includes('controls')) row.controls = t
  experimentRows.set(describe, row)
}

const s = report.stats ?? {}
const lines = [
  '## Browser tests (Playwright)',
  '',
  `**${s.expected ?? 0} passed**, ${s.unexpected ?? 0} failed, ${s.flaky ?? 0} flaky, ${s.skipped ?? 0} skipped · ${Math.round((s.duration ?? 0) / 1000)} s`,
  '',
  `### Experiments (${experimentRows.size})`,
  '',
  '| Experiment | Opens + 3D scene | 2D fallback (no WebGL) | Controls → readings | Control that moved the readings |',
  '| --- | --- | --- | --- | --- |',
]
for (const [name, row] of [...experimentRows].sort(([a], [b]) => a.localeCompare(b))) {
  const control = row.controls?.annotations.find((a) => a.type === 'control')?.description ?? ''
  lines.push(`| \`${name}\` | ${icon(row.scene)} | ${icon(row.fallback)} | ${icon(row.controls)} | ${control.replace(/\|/g, '\\|')} |`)
}
lines.push('', `### Pages and navigation (${others.length})`, '', '| Test | Result |', '| --- | --- |')
for (const t of others) lines.push(`| ${[...t.path.slice(1), t.title].join(' › ')} | ${icon(t)} |`)

const failed = tests.filter((t) => t.status === 'unexpected')
if (failed.length) {
  lines.push('', '### Failures', '')
  for (const t of failed) {
    lines.push(`- **${[...t.path.slice(1), t.title].join(' › ')}**`)
    if (t.error) lines.push('  ```', ...t.error.split('\n').slice(0, 12).map((l) => `  ${l.replace(/\u001b\[[0-9;]*m/g, '')}`), '  ```')
  }
}

const markdown = lines.join('\n') + '\n'
process.stdout.write(markdown)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown)
