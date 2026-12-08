import { chromium } from 'playwright'

const URL = process.env.E2E_URL || 'http://localhost:4173'
const TIMEOUT = 30000

const browser = await chromium.launch()
let failed = false
try {
  const context = await browser.newContext()
  await context.addInitScript(() => {
    localStorage.setItem('gitify_current_lesson', '1')
  })
  const page = await context.newPage()
  const pageErrors = []
  page.on('pageerror', (err) => pageErrors.push(err.message))

  await page.goto(`${URL}/?dyno_region=IN&dyno_date=2026-10-18&dyno_time=21:00&dyno_device=mobile`, { waitUntil: 'domcontentloaded', timeout: TIMEOUT })

  // Dyno-Dan SDK should attach adaptive attributes to the Intro container
  const intro = page.locator('.intro-fullpage[data-dyno-motion]')
  await intro.waitFor({ state: 'visible', timeout: TIMEOUT })
  const motionTier = await intro.getAttribute('data-dyno-motion')
  const layoutMode = await intro.getAttribute('data-dyno-layout')
  if (!motionTier || !layoutMode) {
    throw new Error(`Expected data-dyno-motion and data-dyno-layout, got motion=${motionTier}, layout=${layoutMode}`)
  }
  await page.locator('.intro-fullpage[data-dyno-layout]').waitFor({ state: 'visible', timeout: TIMEOUT })
  await page.locator('.dyno-sim-banner').waitFor({ state: 'visible', timeout: TIMEOUT })
  await page.locator('[data-dyno-festival-card]').waitFor({ state: 'visible', timeout: TIMEOUT })

  // Dyno status pill should render cleanly on desktop and open the lazy Shadow DOM Control Panel
  const pill = page.locator('.dyno-status-pill')
  await pill.waitFor({ state: 'visible', timeout: TIMEOUT })
  await pill.click()
  const controlHost = page.locator('[data-dyno-control-host="true"]')
  await controlHost.waitFor({ state: 'attached', timeout: TIMEOUT })
  const hasShadowTitle = await controlHost.evaluate((el) => {
    const text = el.shadowRoot?.textContent || ''
    return text.includes('Dyno-Dan Studio') || text.includes('Dyno-Dan Control Panel')
  })
  if (!hasShadowTitle) {
    throw new Error('Expected Shadow DOM Control Panel to render inside [data-dyno-control-host="true"]')
  }
  await controlHost.evaluate((el) => el.shadowRoot?.querySelector('button.close')?.click())
  await controlHost.waitFor({ state: 'detached', timeout: TIMEOUT })

  // Click primary CTA and verify reward is persisted locally before transitioning to Lesson 1
  await page.locator('button[data-dyno-cta="true"]').click()
  await page.locator('input[placeholder*="Type command"]').waitFor({ state: 'visible', timeout: TIMEOUT })

  const persistedRaw = await page.evaluate(() => localStorage.getItem('dyno-dan-site:gitify'))
  if (!persistedRaw) throw new Error('Expected dyno-dan-site:gitify persisted state in localStorage')
  const persisted = JSON.parse(persistedRaw)
  const totalAlpha = Object.values(persisted.policy.globalPriors).reduce((sum, p) => sum + p.alpha, 0)
  if (totalAlpha <= persisted.arms.length) {
    throw new Error(`Expected CTA conversion to increment alpha prior, totalAlpha=${totalAlpha}`)
  }

  if (pageErrors.length) {
    throw new Error(`Unexpected page errors: ${pageErrors.join('; ')}`)
  }

  console.log(`E2E DYNO PASS: motion=${motionTier}, layout=${layoutMode}, totalAlpha=${totalAlpha}`)
} catch (e) {
  console.error('E2E DYNO FAIL:', e.message)
  failed = true
} finally {
  await browser.close()
}
process.exit(failed ? 1 : 0)
