export const GITIFY_SITE_ID = 'gitify'

const INTRO_URL_PARAMS = [
  'dyno_region',
  'dyno_date',
  'dyno_time',
  'dyno_device',
  'dyno_network',
  'dyno_motion',
  'dyno_control',
]

export function shouldForceIntroFromUrl(search = '') {
  const params = new URLSearchParams(search)
  return params.get('intro') === '1' || INTRO_URL_PARAMS.some((key) => Boolean(params.get(key)?.trim()))
}

export const GITIFY_ALLOWED_COPY = [
  'gitify-features.heading',
  'gitify-features.text',
  'gitify-challenge.heading',
  'gitify-challenge.text',
]

export const GITIFY_SECTION_ORDER = [
  'gitify-hero',
  'gitify-features',
  'gitify-challenge',
  'gitify-tour',
  'gitify-cta',
]

export const GITIFY_ARMS = [
  {
    id: 'gitify-obsidian-balanced',
    layoutMode: 'split-hero',
    sectionOrder: [...GITIFY_SECTION_ORDER],
    collapsedIds: [],
    ctaPlacement: 'hero',
    themePalette: {
      background: '#0d1117',
      foreground: '#f0f6fc',
      accent: '#38bdf8',
      ctaBackground: '#1d4ed8',
      ctaForeground: '#ffffff',
    },
    density: 'comfortable',
    motionTier: 'reduced-motion',
  },
  {
    id: 'gitify-challenge-first',
    layoutMode: 'two-col-fast',
    sectionOrder: [
      'gitify-hero',
      'gitify-challenge',
      'gitify-features',
      'gitify-tour',
      'gitify-cta',
    ],
    collapsedIds: [],
    ctaPlacement: 'full-width-fast',
    themePalette: {
      background: '#161008',
      foreground: '#fef3c7',
      accent: '#f59e0b',
      ctaBackground: '#b45309',
      ctaForeground: '#ffffff',
    },
    copyOverrides: {
      'gitify-challenge.heading': 'Why Teams Rely on Visual Git',
      'gitify-features.heading': 'Master Branching & Merges Faster',
    },
    density: 'comfortable',
    motionTier: 'reduced-motion',
  },
  {
    id: 'gitify-mobile-compact',
    layoutMode: 'compact-stack',
    sectionOrder: [...GITIFY_SECTION_ORDER],
    collapsedIds: [],
    ctaPlacement: 'sticky-bottom',
    themePalette: {
      background: '#061a19',
      foreground: '#ecfeff',
      accent: '#2dd4bf',
      ctaBackground: '#0f766e',
      ctaForeground: '#ffffff',
    },
    copyOverrides: {
      'gitify-features.heading': 'Learn Core Git Commands in 3 Steps',
    },
    density: 'compact',
    motionTier: 'static-lite',
  },
  {
    id: 'gitify-parallax-showcase',
    layoutMode: 'parallax-showcase',
    sectionOrder: [...GITIFY_SECTION_ORDER],
    collapsedIds: [],
    ctaPlacement: 'hero',
    themePalette: {
      background: '#0f0d1f',
      foreground: '#eef2ff',
      accent: '#a78bfa',
      ctaBackground: '#4338ca',
      ctaForeground: '#ffffff',
    },
    density: 'spacious',
    motionTier: 'full-parallax',
  },
  {
    id: 'gitify-static-accessible',
    layoutMode: 'two-col-fast',
    sectionOrder: [...GITIFY_SECTION_ORDER],
    collapsedIds: [],
    ctaPlacement: 'full-width-fast',
    themePalette: {
      background: '#f8fafc',
      foreground: '#0f172a',
      accent: '#1d4ed8',
      ctaBackground: '#1e3a8a',
      ctaForeground: '#ffffff',
    },
    density: 'compact',
    motionTier: 'static-lite',
  },
]

function encodeContextKey(context) {
  return [
    context.region || 'US',
    context.device || 'desktop',
    context.timeBucket || 'day',
    context.visitorType || 'new',
    context.network || 'fast',
    context.reducedMotionPref ? 'reduced' : 'motion',
  ].join('|')
}

function makeFreshLocalToken(now) {
  const payload = JSON.stringify({ exp: now + 24 * 60 * 60 * 1000 })
  const encoded = typeof btoa === 'function'
    ? btoa(payload).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
    : Buffer.from(payload, 'utf8').toString('base64url')
  return `${encoded}.local`
}

function pickStarterArmForContextKey(contextKey) {
  const [region = 'US', device = 'desktop', , , network = 'fast', motion = 'motion'] = String(contextKey || '').split('|')
  if (motion === 'reduced') return 'gitify-static-accessible'
  if (device === 'mobile' || network === 'slow') return 'gitify-mobile-compact'
  if (region === 'IN' || region === 'DE') return 'gitify-challenge-first'
  return 'gitify-parallax-showcase'
}

export function createDefaultGitifyPolicyState(now = Date.now()) {
  const globalPriors = {}
  for (const arm of GITIFY_ARMS) {
    globalPriors[arm.id] = { armId: arm.id, alpha: 1, beta: 1, updatedAt: now }
  }
  return {
    version: 1,
    siteId: GITIFY_SITE_ID,
    arms: GITIFY_ARMS.map((arm) => ({
      ...arm,
      sectionOrder: [...arm.sectionOrder],
      collapsedIds: [...arm.collapsedIds],
      themePalette: { ...arm.themePalette },
    })),
    policy: {
      version: 1,
      globalPriors,
      contextPosteriors: {},
      decayFactor: 0.999,
    },
    evolvedCount: 0,
    updatedAt: now,
  }
}

export function recordLocalGitifyReward(state, payload, now = Date.now()) {
  const armId = payload?.armId
  if (!armId || !state.arms.some((arm) => arm.id === armId)) {
    return { accepted: false, state }
  }
  const reward = payload.reward === 1 ? 1 : 0
  const upgrade = Boolean(payload.upgradeFromBounce && reward === 1)
  const ctxKey = payload.context ? encodeContextKey(payload.context) : 'US|desktop|day|new|fast|motion'

  const updatePosterior = (prior) => {
    const base = prior || { armId, alpha: 1, beta: 1, updatedAt: now }
    return {
      armId,
      alpha: base.alpha + (reward === 1 ? 1 : 0),
      beta: upgrade ? Math.max(1, base.beta - 1) : base.beta + (reward === 0 ? 1 : 0),
      updatedAt: now,
    }
  }

  const nextGlobal = {
    ...state.policy.globalPriors,
    [armId]: updatePosterior(state.policy.globalPriors[armId]),
  }
  const existingRow = state.policy.contextPosteriors[ctxKey] || {}
  const nextContext = {
    ...state.policy.contextPosteriors,
    [ctxKey]: {
      ...existingRow,
      [armId]: updatePosterior(existingRow[armId]),
    },
  }

  const nextState = {
    ...state,
    policy: {
      ...state.policy,
      globalPriors: nextGlobal,
      contextPosteriors: nextContext,
    },
    updatedAt: now,
  }
  return { accepted: true, state: nextState }
}

export function resolveDynoConfig() {
  const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {}
  let searchPolicy = ''
  if (typeof window !== 'undefined' && window.location) {
    const params = new URLSearchParams(window.location.search)
    searchPolicy = params.get('dyno_policy') || ''
  }
  const siteId = env.VITE_DYNO_SITE_ID || GITIFY_SITE_ID
  const policyUrl = searchPolicy || env.VITE_DYNO_POLICY_URL || ''
  const rewardUrl = env.VITE_DYNO_REWARD_URL || ''
  return { siteId, policyUrl, rewardUrl, hasRemote: Boolean(policyUrl) }
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

export function createGitifyFetchAdapter({
  sdk,
  siteId = GITIFY_SITE_ID,
  policyUrl = '',
  rewardUrl = '',
  remoteFetch = typeof fetch === 'function' ? fetch.bind(globalThis) : undefined,
  onSourceChange,
} = {}) {
  const loadState = () => {
    const loaded = sdk?.loadPersistedSiteState?.(siteId)
    if (loaded) return loaded
    const initial = createDefaultGitifyPolicyState()
    sdk?.savePersistedSiteState?.(initial)
    return initial
  }

  const saveState = (state) => {
    sdk?.savePersistedSiteState?.(state)
  }

  return async function dynoFetch(input, init = {}) {
    const url = String(input)
    const method = (init.method || 'GET').toUpperCase()

    if (policyUrl && remoteFetch) {
      try {
        const parsedPolicy = new URL(policyUrl, typeof location !== 'undefined' ? location.href : 'http://localhost')
        const remoteOrigin = parsedPolicy.origin
        const target = method === 'POST' && rewardUrl && url.includes('/api/reward')
          ? rewardUrl
          : url.startsWith('/')
            ? `${remoteOrigin}${url}`
            : input
        const res = await remoteFetch(target, init)
        if (res.ok) {
          onSourceChange?.('remote')
          return res
        }
      } catch {
        // Fall through to verified local Bandit policy when remote server is offline.
      }
    }

    onSourceChange?.('local')

    if (method === 'GET' && url.includes('/api/policy')) {
      const now = Date.now()
      const state = loadState()
      const parsed = new URL(url, 'http://localhost')
      const ctxKey = parsed.searchParams.get('contextKey') || ''
      const existingBucket = ctxKey ? state.policy.contextPosteriors[ctxKey] : undefined
      let selectedArmId
      let assignmentMode
      if (ctxKey && (!existingBucket || Object.keys(existingBucket).length === 0)) {
        const preferredId = pickStarterArmForContextKey(ctxKey)
        const seededBucket = {}
        for (const arm of state.arms) {
          seededBucket[arm.id] = {
            armId: arm.id,
            alpha: arm.id === preferredId ? 8 : 1,
            beta: arm.id === preferredId ? 1 : 2,
            updatedAt: now,
          }
        }
        state.policy.contextPosteriors = {
          ...state.policy.contextPosteriors,
          [ctxKey]: seededBucket,
        }
        saveState(state)
        selectedArmId = preferredId
        assignmentMode = 'bandit'
      }
      const sessionId = `local_${now.toString(36)}_${Math.random().toString(36).slice(2, 8)}`
      return jsonResponse({
        ...state,
        ...(selectedArmId ? { selectedArmId, assignmentMode } : {}),
        sessionId,
        sessionToken: makeFreshLocalToken(now),
      })
    }

    if (method === 'POST' && url.includes('/api/reward')) {
      try {
        const payload = JSON.parse(String(init.body || '{}'))
        const current = loadState()
        const updated = recordLocalGitifyReward(current, payload)
        if (updated.accepted) saveState(updated.state)
        return jsonResponse({ accepted: updated.accepted, state: updated.state })
      } catch {
        return jsonResponse({ accepted: false }, 400)
      }
    }

    if (method === 'POST' && url.includes('/api/arms/admit')) {
      try {
        const payload = JSON.parse(String(init.body || '{}'))
        const arm = payload?.arm
        if (!arm || typeof arm.id !== 'string') return jsonResponse({ accepted: false }, 400)
        const current = loadState()
        if (current.arms.some((item) => item.id === arm.id)) {
          return jsonResponse({ accepted: true, state: current })
        }
        const now = Date.now()
        const nextState = {
          ...current,
          arms: [...current.arms, arm],
          policy: {
            ...current.policy,
            globalPriors: {
              ...current.policy.globalPriors,
              [arm.id]: { armId: arm.id, alpha: 1, beta: 1, updatedAt: now },
            },
          },
          updatedAt: now,
        }
        saveState(nextState)
        return jsonResponse({ accepted: true, state: nextState })
      } catch {
        return jsonResponse({ accepted: false }, 400)
      }
    }

    if (method === 'POST' && url.includes('/api/reset')) {
      const current = loadState()
      const fresh = createDefaultGitifyPolicyState()
      fresh.policy.version = (current?.policy?.version || 1) + 1
      saveState(fresh)
      return jsonResponse(fresh)
    }

    return jsonResponse({ error: 'unsupported dyno endpoint' }, 404)
  }
}
