import { useCallback, useEffect, useRef, useState } from 'react'
import { createGitifyFetchAdapter, GITIFY_ALLOWED_COPY, GITIFY_SITE_ID, resolveDynoConfig } from './gitifyPolicy.js'

export function useDynoDan(containerRef, { enabled = true } = {}) {
  const bootRef = useRef(null)
  const [dynoState, setDynoState] = useState({
    active: false,
    armId: null,
    motionTier: null,
    layoutMode: null,
    ctaPlacement: null,
    density: null,
    regionEvent: null,
    regionEventName: null,
    source: 'local',
  })
  const [simulation, setSimulation] = useState(null)

  useEffect(() => {
    if (!enabled) return
    const root = containerRef?.current
    const sdk = typeof window !== 'undefined' ? window.DynoDanSDK : undefined
    if (!root || !sdk?.bootDynoFromScript) return

    const config = resolveDynoConfig()
    let latestSource = config.hasRemote ? 'remote' : 'local'
    const dynoFetch = createGitifyFetchAdapter({
      sdk,
      siteId: config.siteId || GITIFY_SITE_ID,
      policyUrl: config.policyUrl,
      rewardUrl: config.rewardUrl,
      onSourceChange: (nextSource) => {
        latestSource = nextSource
      },
    })

    let boot = null
    const syncAttributes = () => {
      const motionTier = root.getAttribute('data-dyno-motion')
      const layoutMode = root.getAttribute('data-dyno-layout')
      const ctaPlacement = root.getAttribute('data-dyno-cta-placement')
      const density = root.getAttribute('data-dyno-density')
      const regionEvent = root.getAttribute('data-dyno-region-event')
      const regionEventName = root.getAttribute('data-dyno-region-event-name')
      if (!motionTier && !boot?.applied) return
      setDynoState({
        active: true,
        armId: boot?.armId || null,
        motionTier,
        layoutMode,
        ctaPlacement,
        density,
        regionEvent,
        regionEventName,
        source: latestSource,
      })
    }

    const observer = typeof MutationObserver !== 'undefined'
      ? new MutationObserver(syncAttributes)
      : null
    observer?.observe(root, {
      attributes: true,
      attributeFilter: [
        'data-dyno-motion',
        'data-dyno-layout',
        'data-dyno-cta-placement',
        'data-dyno-density',
        'data-dyno-region-event',
        'data-dyno-region-event-name',
      ],
    })

    const inferred = sdk.inferAstFromDOM?.(root, config.siteId || GITIFY_SITE_ID)
    const ast = inferred
      ? {
          ...inferred,
          metadata: {
            ...(inferred.metadata || {}),
            allowedCopy: GITIFY_ALLOWED_COPY,
          },
        }
      : undefined

    boot = sdk.bootDynoFromScript({
      root,
      ...(ast ? { ast } : {}),
      siteId: config.siteId || GITIFY_SITE_ID,
      policyUrl: `/api/policy?siteId=${encodeURIComponent(config.siteId || GITIFY_SITE_ID)}`,
      rewardUrl: '/api/reward',
      controlUrl: '/dyno-control.global.js',
      fetch: dynoFetch,
    })
    bootRef.current = boot
    setSimulation(boot?.simulation?.active ? boot.simulation.overrides : null)

    return () => {
      observer?.disconnect()
      boot?.stop?.()
      if (bootRef.current === boot) bootRef.current = null
    }
  }, [containerRef, enabled])

  const openControl = useCallback((mountTarget) => {
    return bootRef.current?.openControl?.(mountTarget)
  }, [])

  const closeControl = useCallback(() => {
    bootRef.current?.closeControl?.()
  }, [])

  const exitSimulation = useCallback(() => {
    if (bootRef.current?.exitSimulation) { bootRef.current.exitSimulation(); return }
    // Older SDK bundles: drop the dyno_* params ourselves.
    const url = new URL(window.location.href)
    for (const key of ['dyno_region', 'dyno_date', 'dyno_time', 'dyno_device', 'dyno_network', 'dyno_motion']) url.searchParams.delete(key)
    window.location.assign(url.toString())
  }, [])

  return { ...dynoState, simulation, openControl, closeControl, exitSimulation }
}
