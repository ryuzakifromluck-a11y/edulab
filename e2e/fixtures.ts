import { test as base, expect, type Page, type TestInfo } from '@playwright/test'

/**
 * Shared test fixture: every test gets a page whose browser errors are collected and checked
 * when the test ends. A test fails on any of these:
 *
 *   - an uncaught exception or unhandled rejection in the page (`pageerror`);
 *   - a `console.error` message (React errors, the 3D crash boundary, failed asset loads…);
 *   - an error report the app's own monitoring tried to send to `/api/errors`;
 *   - a same-origin asset (script, chunk, style, image, font) that failed, answered >= 400, or
 *     was missing (the preview server answers a missing file with index.html).
 *
 * Warnings are recorded in the attachment but do not fail a test (three.js deprecation notices
 * and SwiftShader driver messages are warnings).
 *
 * The site is tested as a static build with no backend. Requests to `/api/*` are answered by
 * stubs so the result never depends on a live server: analytics and error reports get `204`,
 * everything else gets `503 {"error":"server"}`, which is how the app sees an unreachable API.
 */

export interface BrowserIssue {
  kind: 'pageerror' | 'console.error' | 'app-error-report' | 'asset'
  text: string
  url?: string
}

/**
 * Console errors that are expected and not a bug. Each entry needs a reason.
 * Keep this list empty unless there is no other way; never add an entry to hide an app error.
 */
const ALLOWED_CONSOLE_ERRORS: { pattern: RegExp; reason: string }[] = []

export class BrowserErrors {
  readonly issues: BrowserIssue[] = []
  readonly warnings: string[] = []
  readonly apiCalls: string[] = []

  constructor(private readonly origin: string) {}

  attach(page: Page) {
    page.on('pageerror', (err) => {
      this.issues.push({ kind: 'pageerror', text: `${err.name}: ${err.message}\n${err.stack ?? ''}`.trim() })
    })

    page.on('console', (msg) => {
      const url = msg.location()?.url
      if (msg.type() === 'warning') {
        this.warnings.push(msg.text())
        return
      }
      if (msg.type() !== 'error') return
      const text = msg.text()
      // The browser logs every non-2xx response as "Failed to load resource". For our own API
      // stubs that is expected (they answer 503 by design); real asset failures are reported
      // separately by the response listener below, with their URL.
      if (text.startsWith('Failed to load resource') && url && this.isApi(url)) return
      if (ALLOWED_CONSOLE_ERRORS.some((a) => a.pattern.test(text))) return
      this.issues.push({ kind: 'console.error', text, url })
    })

    page.on('response', (res) => {
      const url = res.url()
      if (!this.isSameOrigin(url) || this.isApi(url)) return
      if (res.status() >= 400) {
        this.issues.push({ kind: 'asset', text: `HTTP ${res.status()}`, url })
        return
      }
      // `vite preview` answers unknown paths with index.html (200), so a missing chunk, style,
      // image or font shows up as HTML where an asset was expected.
      const type = res.request().resourceType()
      const contentType = res.headers()['content-type'] ?? ''
      if (['script', 'stylesheet', 'image', 'font'].includes(type) && contentType.includes('text/html')) {
        this.issues.push({ kind: 'asset', text: `missing ${type}: got an HTML page instead`, url })
      }
    })

    page.on('requestfailed', (req) => {
      const url = req.url()
      if (!this.isSameOrigin(url) || this.isApi(url)) return
      const reason = req.failure()?.errorText ?? 'failed'
      // Navigating away cancels in-flight requests; that is not an error.
      if (reason.includes('ERR_ABORTED')) return
      this.issues.push({ kind: 'asset', text: reason, url })
    })

    // The app reports caught errors (including a 3D scene that crashed into the 2D fallback)
    // with sendBeacon/fetch to /api/errors. The request event sees beacons too.
    page.on('request', (req) => {
      const url = req.url()
      if (this.isSameOrigin(url) && new URL(url).pathname === '/api/errors') {
        this.issues.push({ kind: 'app-error-report', text: req.postData() ?? '(empty report)', url })
      }
    })
  }

  async stubApi(page: Page) {
    await page.route(
      (url) => this.isSameOrigin(url.href) && this.isApi(url.href),
      async (route) => {
        const { pathname } = new URL(route.request().url())
        this.apiCalls.push(`${route.request().method()} ${pathname}`)
        if (pathname.startsWith('/api/analytics') || pathname === '/api/errors') {
          await route.fulfill({ status: 204 })
          return
        }
        await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'server' }) })
      },
    )
  }

  summary(): string {
    const lines = [
      `Issues (${this.issues.length}):`,
      ...this.issues.map((i) => `  [${i.kind}] ${i.text}${i.url ? `\n      at ${i.url}` : ''}`),
      '',
      `Warnings (${this.warnings.length}, not failing):`,
      ...[...new Set(this.warnings)].map((w) => `  ${w}`),
      '',
      `Stubbed API calls (${this.apiCalls.length}):`,
      ...[...new Set(this.apiCalls)].map((c) => `  ${c}`),
    ]
    return lines.join('\n')
  }

  private isSameOrigin(url: string) {
    return url.startsWith(this.origin)
  }

  private isApi(url: string) {
    try {
      return new URL(url).pathname.startsWith('/api/')
    } catch {
      return false
    }
  }
}

async function attachConsole(testInfo: TestInfo, errors: BrowserErrors) {
  await testInfo.attach('browser-console.txt', { body: errors.summary(), contentType: 'text/plain' })
}

export const test = base.extend<{ browserErrors: BrowserErrors }>({
  browserErrors: [
    async ({ page, baseURL }, provide, testInfo) => {
      const errors = new BrowserErrors(new URL(baseURL!).origin)
      errors.attach(page)
      await errors.stubApi(page)
      await provide(errors)
      if (errors.issues.length > 0 || testInfo.status !== testInfo.expectedStatus) await attachConsole(testInfo, errors)
      expect(errors.issues, `Unexpected browser errors:\n${errors.summary()}`).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
