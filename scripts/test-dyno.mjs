import assert from 'node:assert'
import { existsSync, readFileSync } from 'node:fs'
import {
  GITIFY_SITE_ID,
  GITIFY_SECTION_ORDER,
  GITIFY_ARMS,
  createDefaultGitifyPolicyState,
  recordLocalGitifyReward,
  createGitifyFetchAdapter,
  shouldForceIntroFromUrl,
} from '../src/dyno/gitifyPolicy.js'

assert.strictEqual(shouldForceIntroFromUrl('?dyno_region=IN'), true)
assert.strictEqual(shouldForceIntroFromUrl('?dyno_motion=reduced'), true)
assert.strictEqual(shouldForceIntroFromUrl('?intro=1'), true)
assert.strictEqual(shouldForceIntroFromUrl(''), false)
assert.strictEqual(shouldForceIntroFromUrl('?utm_source=x'), false)

// 1. Verify bundled Dyno-Dan SDK & lazy Control Panel bundle + index.html script tag
assert.ok(existsSync('public/dyno-sdk.global.js'), 'public/dyno-sdk.global.js must exist')
assert.ok(existsSync('public/dyno-control.global.js'), 'public/dyno-control.global.js must exist')
const sdkBundle = readFileSync('public/dyno-sdk.global.js', 'utf8')
assert.ok(sdkBundle.includes('bootDynoFromScript'), 'SDK bundle must export bootDynoFromScript')
assert.ok(sdkBundle.includes('applyVariantToDOM'), 'SDK bundle must export applyVariantToDOM')
assert.ok(sdkBundle.includes('openControl'), 'SDK bundle must expose openControl')
const controlBundle = readFileSync('public/dyno-control.global.js', 'utf8')
assert.ok(controlBundle.includes('Dyno-Dan Studio') || controlBundle.includes('Dyno-Dan Control Panel'), 'Control bundle must contain Control Studio UI')

const indexHtml = readFileSync('index.html', 'utf8')
assert.ok(indexHtml.includes('/dyno-sdk.global.js'), 'index.html must load /dyno-sdk.global.js')

// 2. Verify Intro.jsx & App.jsx have required Dyno-Dan DOM hooks & locks
const introSource = readFileSync('src/components/Intro.jsx', 'utf8')
for (const sectionId of GITIFY_SECTION_ORDER) {
  assert.ok(
    introSource.includes(`data-dyno-section="${sectionId}"`),
    `Intro.jsx must mark data-dyno-section="${sectionId}"`
  )
}
assert.ok(introSource.includes('data-dyno-cta="true"'), 'Intro.jsx must mark primary CTA with data-dyno-cta')
assert.ok(introSource.includes('data-dyno-lock="true"'), 'Intro.jsx must lock stateful visual/tour sections')
assert.ok(introSource.includes('data-dyno-festival-slot="true"'), 'Intro.jsx must declare a reversible festival slot')

const appSource = readFileSync('src/App.jsx', 'utf8')
assert.ok(appSource.includes('data-dyno-lock="true"'), 'App.jsx must lock stateful lesson workspace')

// 3. Verify policy arms & locked slot invariants
const lockedIndex = GITIFY_SECTION_ORDER.indexOf('gitify-tour')
assert.strictEqual(lockedIndex, 3)
assert.ok(GITIFY_ARMS.length >= 4, 'Must define multiple verified optimization arms')
for (const arm of GITIFY_ARMS) {
  assert.strictEqual(arm.sectionOrder.length, GITIFY_SECTION_ORDER.length)
  assert.strictEqual(
    arm.sectionOrder[lockedIndex],
    'gitify-tour',
    `Arm ${arm.id} must preserve locked gitify-tour at slot ${lockedIndex}`
  )
  assert.ok(!arm.collapsedIds.includes('gitify-cta'), `Arm ${arm.id} must never collapse primary CTA`)
  assert.ok(!arm.collapsedIds.includes('gitify-tour'), `Arm ${arm.id} must never collapse locked tour`)
}

// 4. Verify local policy initialization, reward recording, and bounce->click upgrade
const storage = new Map()
const fakeSdk = {
  loadPersistedSiteState: (siteId) => storage.get(siteId),
  savePersistedSiteState: (state) => {
    storage.set(state.siteId, state)
    return true
  },
}

const initial = createDefaultGitifyPolicyState(1000)
assert.strictEqual(initial.siteId, GITIFY_SITE_ID)
assert.strictEqual(initial.arms.length, GITIFY_ARMS.length)

const ctx = {
  region: 'US',
  device: 'desktop',
  timeBucket: 'day',
  visitorType: 'new',
  network: 'fast',
  reducedMotionPref: false,
}
const armId = GITIFY_ARMS[0].id
const bounced = recordLocalGitifyReward(initial, { armId, reward: 0, context: ctx }, 2000)
assert.strictEqual(bounced.accepted, true)
assert.strictEqual(bounced.state.policy.globalPriors[armId].beta, 2)

const upgraded = recordLocalGitifyReward(
  bounced.state,
  { armId, reward: 1, upgradeFromBounce: true, context: ctx },
  3000
)
assert.strictEqual(upgraded.accepted, true)
assert.strictEqual(upgraded.state.policy.globalPriors[armId].alpha, 2)
assert.strictEqual(upgraded.state.policy.globalPriors[armId].beta, 1)

// 5. Verify fetch adapter serves policy and falls back locally when remote fails
let sourceObserved = null
const dynoFetch = createGitifyFetchAdapter({
  sdk: fakeSdk,
  policyUrl: 'https://unreachable.invalid/api/policy',
  remoteFetch: async () => {
    throw new Error('network down')
  },
  onSourceChange: (src) => {
    sourceObserved = src
  },
})

const policyRes = await dynoFetch('/api/policy?siteId=gitify')
assert.strictEqual(policyRes.status, 200)
assert.strictEqual(sourceObserved, 'local')
const policyJson = await policyRes.json()
assert.strictEqual(policyJson.siteId, 'gitify')
assert.ok(policyJson.sessionToken.endsWith('.local'))

const rewardRes = await dynoFetch('/api/reward', {
  method: 'POST',
  body: JSON.stringify({ armId, reward: 1, context: ctx }),
})
assert.strictEqual(rewardRes.status, 200)
const rewardJson = await rewardRes.json()
assert.strictEqual(rewardJson.accepted, true)
assert.strictEqual(storage.get('gitify').policy.globalPriors[armId].alpha, 2)

const admitRes = await dynoFetch('/api/arms/admit', {
  method: 'POST',
  body: JSON.stringify({ arm: { ...GITIFY_ARMS[0], id: 'gitify-admitted-test' } }),
})
assert.strictEqual(admitRes.status, 200)
const admitJson = await admitRes.json()
assert.strictEqual(admitJson.accepted, true)
assert.ok(storage.get('gitify').arms.some((a) => a.id === 'gitify-admitted-test'))

const resetRes = await dynoFetch('/api/reset', { method: 'POST', body: JSON.stringify({ siteId: 'gitify' }) })
assert.strictEqual(resetRes.status, 200)
const resetJson = await resetRes.json()
assert.strictEqual(resetJson.policy.version, 2)

// 6. Verify remote fetch adapter does NOT rewrite /api/arms/admit or /api/reset to rewardUrl
const seenUrls = []
const remoteAdapter = createGitifyFetchAdapter({
  sdk: fakeSdk,
  policyUrl: 'http://localhost:8787/api/policy?siteId=gitify',
  rewardUrl: 'http://localhost:8787/api/reward',
  remoteFetch: async (url) => {
    seenUrls.push(String(url))
    return new Response(JSON.stringify({ accepted: true }), { status: 200 })
  },
})
await remoteAdapter('http://localhost:8787/api/arms/admit', { method: 'POST', body: '{}' })
await remoteAdapter('http://localhost:8787/api/reset', { method: 'POST', body: '{}' })
await remoteAdapter('/api/reward', { method: 'POST', body: '{}' })
assert.deepStrictEqual(seenUrls, [
  'http://localhost:8787/api/arms/admit',
  'http://localhost:8787/api/reset',
  'http://localhost:8787/api/reward',
])

// 7. Verify first-visit contextKey selects distinct layout/motion starter arms
const ctxStorage = new Map()
const ctxAdapter = createGitifyFetchAdapter({
  sdk: {
    loadPersistedSiteState: (id) => ctxStorage.get(id),
    savePersistedSiteState: (s) => { ctxStorage.set(s.siteId, s); return true },
  },
})
const mobilePolicy = await (await ctxAdapter('/api/policy?siteId=gitify&contextKey=' + encodeURIComponent('IN|mobile|night|new|fast|motion'))).json()
assert.strictEqual(mobilePolicy.selectedArmId, 'gitify-mobile-compact')
const reducedPolicy = await (await ctxAdapter('/api/policy?siteId=gitify&contextKey=' + encodeURIComponent('RU|desktop|night|new|fast|reduced'))).json()
assert.strictEqual(reducedPolicy.selectedArmId, 'gitify-static-accessible')
const challengePolicy = await (await ctxAdapter('/api/policy?siteId=gitify&contextKey=' + encodeURIComponent('DE|desktop|night|new|fast|motion'))).json()
assert.strictEqual(challengePolicy.selectedArmId, 'gitify-challenge-first')
const showcasePolicy = await (await ctxAdapter('/api/policy?siteId=gitify&contextKey=' + encodeURIComponent('US|desktop|day|new|fast|motion'))).json()
assert.strictEqual(showcasePolicy.selectedArmId, 'gitify-parallax-showcase')

console.log('dyno-dan integration test passed')
