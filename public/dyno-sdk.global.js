"use strict";
var DynoDanSDK = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/sdk/index.ts
  var index_exports = {};
  __export(index_exports, {
    SIMULATION_PARAM_KEYS: () => SIMULATION_PARAM_KEYS,
    SIMULATION_TIME_ZONE: () => SIMULATION_TIME_ZONE,
    admitRemoteArm: () => admitRemoteArm,
    applySimulation: () => applySimulation,
    applyVariantToDOM: () => applyVariantToDOM,
    bootDynoFromScript: () => bootDynoFromScript,
    buildAntiFlickerSnippet: () => buildAntiFlickerSnippet,
    buildSimulationUrl: () => buildSimulationUrl,
    clearPersistedSiteState: () => clearPersistedSiteState,
    clearSessionSelection: () => clearSessionSelection,
    clearStickySelection: () => clearStickySelection,
    createDynoSDK: () => createDynoSDK,
    createEngagementTracker: () => createEngagementTracker,
    exportPolicyJSON: () => exportPolicyJSON,
    fetchRemotePolicy: () => fetchRemotePolicy,
    generateEmbedSnippet: () => generateEmbedSnippet,
    getSessionSelection: () => getSessionSelection,
    inferAstFromDOM: () => inferAstFromDOM,
    loadPersistedSiteState: () => loadPersistedSiteState,
    parseSimulationOverrides: () => parseSimulationOverrides,
    parseSimulationParams: () => parseSimulationParams,
    readSessionSelection: () => readSessionSelection,
    readStickySelection: () => readStickySelection,
    resetRemotePolicy: () => resetRemotePolicy,
    restoreDOMState: () => restoreDOMState,
    savePersistedSiteState: () => savePersistedSiteState,
    sendRemoteReward: () => sendRemoteReward,
    setSessionSelection: () => setSessionSelection,
    simulatedEpoch: () => simulatedEpoch,
    simulationStickyId: () => simulationStickyId,
    stripSimulationParams: () => stripSimulationParams,
    writeSessionSelection: () => writeSessionSelection,
    writeStickySelection: () => writeStickySelection
  });

  // src/engine/siteAst.ts
  var section = (id, kind, heading, text, order, links = [], extra = {}) => ({ id, kind, heading, text, order, links, locked: false, ...extra });
  var BUILTIN_TARGETS = {
    "cloud-saas": { siteId: "cloud-saas", title: "Acme Edge Cloud", source: "builtin", version: 1, primaryCtaId: "saas-cta", sections: [
      section("saas-hero", "hero", "Ship closer to every customer", "A resilient edge platform for teams building globally available products.", 0, [{ href: "#saas-cta", label: "Start free" }]),
      section("saas-features", "features", "One platform, every region", "Deploy compute, storage, and observability across 38 regions.", 1),
      section("saas-proof", "proof", "Trusted by teams that move fast", "99.99% uptime \u2022 4,000+ teams \u2022 SOC 2 Type II", 2),
      section("saas-pricing", "pricing", "Plans that scale with you", "Start free, then pay only for the capacity you use.", 3),
      section("saas-cta", "cta", "Build at the edge", "Create your free workspace in minutes.", 4, [{ href: "https://acme.example/signup", label: "Start free" }], { required: true })
    ] },
    "online-store": { siteId: "online-store", title: "NordCraft Mechanical Store", source: "builtin", version: 1, primaryCtaId: "store-cta", sections: [
      section("store-hero", "hero", "Precision for the everyday", "Thoughtfully engineered mechanical keyboards, built to last.", 0, [{ href: "#store-gallery", label: "Explore keyboards" }]),
      section("store-gallery", "gallery", "Find your feel", "Aluminum, tactile switches, and carefully tuned acoustics.", 1),
      section("store-proof", "proof", "Made for long sessions", "4.9/5 from 1,280 verified makers. Free shipping over $100.", 2),
      section("store-pricing", "pricing", "NordCraft 84 \u2014 $189", "An 84-key wireless mechanical keyboard with a two-year warranty.", 3),
      section("store-cta", "cta", "Make it yours", "Choose a finish and switch type.", 4, [{ href: "/products/nordcraft-84", label: "Add to cart" }], { required: true })
    ] },
    "motion-studio": { siteId: "motion-studio", title: "Kinetix 3D & Parallax Studio", source: "builtin", version: 1, primaryCtaId: "studio-cta", sections: [
      section("studio-hero", "hero", "Digital spaces with a pulse", "We craft immersive 3D experiences for ambitious brands.", 0, [{ href: "#studio-cta", label: "Start a project" }]),
      section("studio-scene", "locked-scene", "Kinetix live scene", "Interactive 3D product scene \u2022 GPU intensive", 1, [], { locked: true, metadata: { "data-dyno-lock": true, heavy: true } }),
      section("studio-proof", "proof", "Built to move people", "Award-winning launches for culture-shaping teams.", 2),
      section("studio-gallery", "gallery", "Selected work", "A collection of spatial stories, product worlds, and motion identities.", 3),
      section("studio-cta", "cta", "Make something unforgettable", "Tell us what you want the world to feel.", 4, [{ href: "https://kinetix.example/contact", label: "Start a project" }], { required: true })
    ] }
  };
  function isSafeHref(href) {
    const value = href.trim();
    if (!value || /[\u0000-\u001f\u007f\\]/.test(value) || /%(?:5c|0[0-9a-f]|1[0-9a-f]|7f)/i.test(value) || value.startsWith("//")) return false;
    try {
      const parsed = new URL(value, "https://safe-base.invalid");
      if (value.startsWith("#")) return parsed.origin === "https://safe-base.invalid" && parsed.pathname === "/";
      if (value.startsWith("/") && !value.startsWith("//")) return parsed.origin === "https://safe-base.invalid";
      return /^https:\/\//i.test(value) && parsed.protocol === "https:" && Boolean(parsed.hostname);
    } catch {
      return false;
    }
  }

  // src/engine/contrast.ts
  function parseHexColor(color) {
    const value = color.trim().replace(/^#/, "");
    if (/^[\da-f]{3}$/i.test(value)) return [...value].map((c) => parseInt(c + c, 16));
    if (/^[\da-f]{6}$/i.test(value)) return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
    if (/^[\da-f]{8}$/i.test(value)) return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
    return null;
  }
  function linearizeSrgbChannel(channel) {
    const srgb = Math.min(255, Math.max(0, channel)) / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  }
  function contrastRatio(foreground, background) {
    const fg = parseHexColor(foreground);
    const bg = parseHexColor(background);
    if (!fg || !bg) return null;
    const alpha = (color) => {
      const value = color.trim().replace(/^#/, "");
      return value.length === 8 ? parseInt(value.slice(6, 8), 16) / 255 : 1;
    };
    const blend = (top, bottom, opacity) => top.map((channel, index) => channel * opacity + bottom[index] * (1 - opacity));
    const opaqueBg = blend(bg, [255, 255, 255], alpha(background));
    const opaqueFg = blend(fg, opaqueBg, alpha(foreground));
    const luminance = (rgb) => 0.2126 * linearizeSrgbChannel(rgb[0]) + 0.7152 * linearizeSrgbChannel(rgb[1]) + 0.0722 * linearizeSrgbChannel(rgb[2]);
    const f = luminance(opaqueFg);
    const b = luminance(opaqueBg);
    return (Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05);
  }

  // src/engine/verification.ts
  var kinds = ["hero", "features", "proof", "pricing", "gallery", "cta", "locked-scene"];
  function validateAST(ast) {
    const issues = [];
    const ids = /* @__PURE__ */ new Set();
    if (!ast || typeof ast !== "object" || !Array.isArray(ast.sections) || typeof ast.siteId !== "string" || !ast.siteId || typeof ast.title !== "string" || !ast.title || !Number.isFinite(ast.version) || !["builtin", "custom-html"].includes(ast.source)) return [{ code: "invalid-ast", message: "AST fields are incomplete or malformed." }];
    for (const section2 of ast.sections) {
      if (!section2 || typeof section2 !== "object") {
        issues.push({ code: "invalid-ast", message: "Section must be an object." });
        continue;
      }
      if (!section2.id || ids.has(section2.id) || !kinds.includes(section2.kind) || !Number.isInteger(section2.order) || section2.order < 0 || !Array.isArray(section2.links)) issues.push({ code: "invalid-ast", message: "Section identity, kind, order, or links are invalid.", sectionId: section2.id });
      ids.add(section2.id);
      for (const link of section2.links) if (!link || typeof link !== "object" || typeof link.href !== "string" || !isSafeHref(link.href) || typeof link.label !== "string") issues.push({ code: "unsafe-link", message: "Section contains an unsafe or malformed link.", sectionId: section2.id });
    }
    const cta = ast.sections.find((s) => s.id === ast.primaryCtaId);
    if (!cta || cta.kind !== "cta") issues.push({ code: "missing-primary-cta", message: "The required primary CTA section is missing or invalid.", sectionId: ast.primaryCtaId });
    return issues;
  }
  function verifyCandidateArm(ast, arm, env) {
    const issues = validateAST(ast);
    if (issues.some((issue) => issue.code === "invalid-ast")) return { accepted: false, issues, effectiveMotionTier: "static-lite" };
    const ids = new Set(ast.sections.map((s) => s.id));
    if (!isValidMutationArmShape(arm)) return { accepted: false, issues: [...issues, { code: "invalid-mutation-reference", message: "Mutation arm shape or values are invalid." }], effectiveMotionTier: "static-lite" };
    if (issues.some((i) => i.code === "unsafe-link")) return { accepted: false, issues, effectiveMotionTier: resolveEffectiveMotionTier(arm.motionTier, env) };
    for (const id of [...arm.sectionOrder, ...arm.collapsedIds]) if (!ids.has(id)) issues.push({ code: "invalid-mutation-reference", message: `Mutation references unknown section '${id}'.`, sectionId: id, armId: arm.id });
    if (arm.sectionOrder.length !== ast.sections.length || new Set(arm.sectionOrder).size !== ast.sections.length || ast.sections.some((section2) => !arm.sectionOrder.includes(section2.id))) issues.push({ code: "invalid-mutation-reference", message: "Section order must be a full permutation of AST section IDs.", armId: arm.id });
    for (const [index, section2] of ast.sections.entries()) {
      if ((section2.locked || section2.kind === "locked-scene") && (arm.sectionOrder[index] !== section2.id || arm.collapsedIds.includes(section2.id))) issues.push({ code: "invalid-mutation-reference", message: "Locked sections must remain uncollapsed in their exact AST slot.", sectionId: section2.id, armId: arm.id });
      if ((section2.required || section2.id === ast.primaryCtaId) && arm.collapsedIds.includes(section2.id)) issues.push({ code: "missing-primary-cta", message: "Required sections must remain visible.", sectionId: section2.id, armId: arm.id });
    }
    const cta = ast.sections.find((s) => s.id === ast.primaryCtaId);
    if (!cta || arm.collapsedIds.includes(ast.primaryCtaId) || !arm.sectionOrder.includes(ast.primaryCtaId)) issues.push({ code: "missing-primary-cta", message: "The required primary CTA would not be visible in this arm.", sectionId: ast.primaryCtaId, armId: arm.id });
    const p = arm.themePalette;
    if ((contrastRatio(p.foreground, p.background) ?? 0) < 4.5 || (contrastRatio(p.ctaForeground, p.ctaBackground) ?? 0) < 4.5 || (contrastRatio(p.accent, p.background) ?? 0) < 3) issues.push({ code: "insufficient-contrast", message: "Palette fails WCAG contrast thresholds.", armId: arm.id });
    const effectiveMotionTier = resolveEffectiveMotionTier(arm.motionTier, env);
    if ((env.prefersReducedMotion || env.context.reducedMotionPref) && (arm.motionTier === "full-parallax" || effectiveMotionTier === "full-parallax")) issues.push({ code: "reduced-motion-violation", message: "Full parallax is prohibited when reduced motion is preferred.", armId: arm.id });
    const complex = arm.layoutMode === "parallax-showcase" || effectiveMotionTier === "full-parallax";
    const constrained = env.performanceTier === "constrained" || env.context.network === "slow" || env.surgeMode;
    if (constrained && (complex || effectiveMotionTier !== "static-lite")) issues.push({ code: "performance-budget-exceeded", message: "Motion or layout complexity exceeds the current performance budget.", armId: arm.id });
    if (arm.copyOverrides) {
      const allowed = ast.metadata?.allowedCopy;
      const approved = (key) => Array.isArray(allowed) ? allowed.includes(key) || allowed.includes(key.split(".")[0]) : Boolean(allowed && typeof allowed === "object" && Object.hasOwn(allowed, key) && allowed[key] === true);
      for (const key of Object.keys(arm.copyOverrides)) {
        const sectionId2 = key.slice(0, key.lastIndexOf("."));
        const section2 = ast.sections.find((item) => item.id === sectionId2);
        if (!section2 || section2.locked || section2.kind === "locked-scene" || section2.required || section2.id === ast.primaryCtaId || env.allowCopyOverrides !== true && !approved(key)) issues.push({ code: "invalid-mutation-reference", message: "Copy override is not permitted for this section.", sectionId: sectionId2, armId: arm.id });
      }
    }
    return { accepted: issues.length === 0, issues, effectiveMotionTier };
  }
  var verificationGate = { verify: verifyCandidateArm };

  // src/engine/bandit.ts
  var DECAY_UNIT_MS = 60 * 60 * 1e3;
  function decayPosterior(posterior, timestamp, decayFactor) {
    if (!posterior) return void 0;
    const factor = Math.pow(Math.min(1, Math.max(0, decayFactor)), Math.max(0, timestamp - posterior.updatedAt) / DECAY_UNIT_MS);
    return { ...posterior, alpha: 1 + (posterior.alpha - 1) * factor, beta: 1 + (posterior.beta - 1) * factor, updatedAt: timestamp };
  }
  var encodeContextKey = (context) => [context.region, context.device, context.timeBucket, context.visitorType, context.network, context.reducedMotionPref ? "reduced" : "motion"].join("|");
  function createInitialPolicyState(armIds = [], now = 0, decayFactor = 0.999) {
    const globalPriors = {};
    for (const armId of armIds) globalPriors[armId] = { armId, alpha: 1, beta: 1, updatedAt: now };
    return { version: 1, globalPriors, contextPosteriors: {}, decayFactor: Math.min(1, Math.max(0, decayFactor)) };
  }
  var uniform = (dependencies) => Math.min(1 - Number.EPSILON, Math.max(Number.EPSILON, dependencies.random()));
  function sampleGamma(shape, dependencies) {
    if (shape < 1) return sampleGamma(shape + 1, dependencies) * Math.pow(uniform(dependencies), 1 / shape);
    const d = shape - 1 / 3;
    const c = 1 / Math.sqrt(9 * d);
    for (let attempt = 0; attempt < 1e3; attempt++) {
      const u1 = uniform(dependencies);
      const u2 = uniform(dependencies);
      const x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const v0 = 1 + c * x;
      if (v0 <= 0) continue;
      const v = v0 * v0 * v0;
      const u = uniform(dependencies);
      if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
    return shape;
  }
  function sampleBeta(alpha, beta, dependencies) {
    if (!(alpha > 0) || !(beta > 0)) throw new RangeError("Beta parameters must be positive.");
    const a = sampleGamma(alpha, dependencies);
    const b = sampleGamma(beta, dependencies);
    return a + b === 0 ? 0.5 : a / (a + b);
  }
  function selectVariantForContext(context, eligibleArms, state, dependencies) {
    const contextKey = encodeContextKey(context);
    const local = state.contextPosteriors[contextKey] ?? {};
    const holdoutRate = Math.min(0.5, Math.max(0, dependencies.holdoutRate ?? 0));
    if (eligibleArms.length > 1 && holdoutRate > 0 && dependencies.random() < holdoutRate) return { armId: eligibleArms[0].id, contextKey, usedGlobalPrior: false, assignmentMode: "holdout-control" };
    let best;
    let bestScore = -1;
    let bestUsedGlobal = false;
    for (const arm of eligibleArms) {
      const timestamp = dependencies.now();
      const localPosterior = decayPosterior(local[arm.id], timestamp, state.decayFactor);
      const globalPosterior = decayPosterior(state.globalPriors[arm.id], timestamp, state.decayFactor);
      const localPulls = localPosterior ? localPosterior.alpha + localPosterior.beta - 2 : 0;
      const sparseWeight = Math.max(0, (5 - localPulls) / 5);
      const otherAlpha = Math.max(0, (globalPosterior?.alpha ?? 1) - (localPosterior?.alpha ?? 1));
      const otherBeta = Math.max(0, (globalPosterior?.beta ?? 1) - (localPosterior?.beta ?? 1));
      const posterior = localPosterior && sparseWeight > 0 && globalPosterior ? { ...localPosterior, alpha: localPosterior.alpha + otherAlpha * sparseWeight, beta: localPosterior.beta + otherBeta * sparseWeight } : localPosterior ?? globalPosterior ?? { armId: arm.id, alpha: 1, beta: 1, updatedAt: dependencies.now() };
      const score = sampleBeta(posterior.alpha, posterior.beta, dependencies);
      if (!best || score > bestScore) {
        best = arm;
        bestScore = score;
        bestUsedGlobal = !localPosterior || localPulls < 5 && Boolean(globalPosterior);
      }
    }
    if (!best) return { armId: "", contextKey, usedGlobalPrior: false };
    return { armId: best.id, contextKey, usedGlobalPrior: bestUsedGlobal, assignmentMode: "bandit" };
  }

  // src/engine/mutator.ts
  var LAYOUT_MODES = ["split-hero", "compact-stack", "two-col-fast", "parallax-showcase"];
  var CTA_PLACEMENTS = ["hero", "sticky-bottom", "full-width-fast"];
  var MOTION_TIERS = ["full-parallax", "reduced-motion", "static-lite"];
  var DENSITY_MODES = ["compact", "comfortable", "spacious"];
  var SAFE_KEYS = (value) => Object.keys(value).every((key) => !["__proto__", "constructor", "prototype"].includes(key));
  var safeRecord = (value) => {
    const prototype = Object.getPrototypeOf(value);
    return prototype === null || prototype === Object.prototype;
  };
  var paletteKeys = ["background", "foreground", "accent", "ctaBackground", "ctaForeground"];
  function isValidThemePalette(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const item = value;
    return safeRecord(item) && SAFE_KEYS(item) && Object.keys(item).length === paletteKeys.length && paletteKeys.every((key) => typeof item[key] === "string" && /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(item[key]));
  }
  function isValidMutationArmShape(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const arm = value;
    const armKeys = Object.keys(arm);
    if (!safeRecord(arm) || !SAFE_KEYS(arm) || armKeys.some((key) => !["id", "layoutMode", "sectionOrder", "collapsedIds", "ctaPlacement", "themePalette", "density", "motionTier", "copyOverrides"].includes(key)) || typeof arm.id !== "string" || !/^(?!__proto__$|constructor$|prototype$)[\w.-]{1,120}$/.test(arm.id) || !LAYOUT_MODES.includes(arm.layoutMode) || !CTA_PLACEMENTS.includes(arm.ctaPlacement) || !MOTION_TIERS.includes(arm.motionTier) || !DENSITY_MODES.includes(arm.density) || !isValidThemePalette(arm.themePalette)) return false;
    const safeIds = (value2) => Array.isArray(value2) && value2.every((id) => typeof id === "string" && /^(?!__proto__$|constructor$|prototype$)[\w.-]+$/.test(id));
    if (!safeIds(arm.sectionOrder) || !safeIds(arm.collapsedIds)) return false;
    if (arm.copyOverrides === void 0) return true;
    if (!arm.copyOverrides || typeof arm.copyOverrides !== "object" || Array.isArray(arm.copyOverrides)) return false;
    const copy = arm.copyOverrides;
    const entries = Object.entries(copy);
    const urlLike = /(?:https?:\/\/|www\.)|\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\b|\/)|\b(?:\d{1,3}\.){3}\d{1,3}\b/i;
    return safeRecord(copy) && SAFE_KEYS(copy) && entries.length <= 20 && entries.every(([key, text]) => /^[\w.-]+\.(?:heading|text)$/.test(key) && !["__proto__", "constructor", "prototype"].includes(key.slice(0, key.lastIndexOf("."))) && typeof text === "string" && text.length >= 1 && text.length <= 140 && !/[\u0000-\u001f\u007f\u0080-\u009f<>]/.test(text) && !urlLike.test(text));
  }
  function resolveEffectiveMotionTier(requested, env) {
    const reduced = env.prefersReducedMotion ?? env.context?.reducedMotionPref ?? false;
    if (reduced) return "static-lite";
    if (requested === "full-parallax" && (env.network === "slow" || env.context?.network === "slow" || env.performanceTier === "constrained" || env.surgeMode)) return "reduced-motion";
    if (env.performanceTier === "constrained" || env.surgeMode) return "static-lite";
    return requested;
  }
  var palette = { background: "#ffffff", foreground: "#172033", accent: "#2563eb", ctaBackground: "#173b82", ctaForeground: "#ffffff" };
  var dark = { background: "#111827", foreground: "#f9fafb", accent: "#93c5fd", ctaBackground: "#f9fafb", ctaForeground: "#111827" };
  var mk = (id, ast, tweaks = {}) => ({ id, layoutMode: "split-hero", sectionOrder: ast.sections.map((s) => s.id), collapsedIds: [], ctaPlacement: "hero", themePalette: palette, density: "comfortable", motionTier: "reduced-motion", ...tweaks });
  var BUILTIN_ARM_CATALOG = {
    "cloud-saas": [mk("saas-balanced", BUILTIN_TARGETS["cloud-saas"]), mk("dark-split-proof-first", BUILTIN_TARGETS["cloud-saas"], { id: "dark-split-proof-first", themePalette: dark, sectionOrder: ["saas-hero", "saas-proof", "saas-features", "saas-pricing", "saas-cta"] }), mk("mobile-compact-sticky-cta", BUILTIN_TARGETS["cloud-saas"], { id: "mobile-compact-sticky-cta", layoutMode: "compact-stack", density: "compact", ctaPlacement: "sticky-bottom", motionTier: "static-lite" }), mk("returning-fast-path", BUILTIN_TARGETS["cloud-saas"], { id: "returning-fast-path", layoutMode: "two-col-fast", ctaPlacement: "full-width-fast", motionTier: "static-lite" })],
    "online-store": [mk("store-product-focus", BUILTIN_TARGETS["online-store"]), mk("store-mobile-sticky", BUILTIN_TARGETS["online-store"], { id: "store-mobile-sticky", layoutMode: "compact-stack", density: "compact", ctaPlacement: "sticky-bottom", motionTier: "static-lite" }), mk("store-proof-first", BUILTIN_TARGETS["online-store"], { id: "store-proof-first", sectionOrder: ["store-hero", "store-proof", "store-gallery", "store-pricing", "store-cta"] })],
    "motion-studio": [mk("studio-balanced", BUILTIN_TARGETS["motion-studio"]), mk("parallax-showcase", BUILTIN_TARGETS["motion-studio"], { id: "parallax-showcase", layoutMode: "parallax-showcase", motionTier: "full-parallax", themePalette: dark }), mk("studio-static-accessible", BUILTIN_TARGETS["motion-studio"], { id: "studio-static-accessible", layoutMode: "two-col-fast", motionTier: "static-lite" })]
  };

  // src/engine/evolution.ts
  var MIN_PULLS_BEFORE_PRUNE = 30;
  var logGamma = (z) => {
    const c = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9984369578019572e-21, 15056327351493116e-23];
    if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
    let x = 0.9999999999998099;
    const n = z - 1;
    for (let i = 0; i < c.length; i++) x += c[i] / (n + i + 1);
    const t = n + c.length - 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (n + 0.5) * Math.log(t) - t + Math.log(x);
  };
  function betaFraction(a, b, x) {
    const qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= 200; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c;
      if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d;
      h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c;
      if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d;
      const delta = d * c;
      h *= delta;
      if (Math.abs(delta - 1) < 3e-12) break;
    }
    return h;
  }
  function betaCdf(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const factor = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log1p(-x));
    return x < (a + 1) / (a + b + 2) ? factor * betaFraction(a, b, x) / a : 1 - factor * betaFraction(b, a, 1 - x) / b;
  }
  function betaQuantile(probability, a, b) {
    let low = 0, high = 1;
    for (let i = 0; i < 60; i++) {
      const middle = (low + high) / 2;
      if (betaCdf(middle, a, b) < probability) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  }
  function credibleBounds(posterior) {
    return { lower95: betaQuantile(0.025, posterior.alpha, posterior.beta), upper95: betaQuantile(0.975, posterior.alpha, posterior.beta) };
  }
  function computeWarmStartPrior(candidateArm, existingArms, policy, now = Date.now(), contextKey) {
    let weightSum = 0, successWeight = 0;
    for (const arm of existingArms) {
      const traits = ["layoutMode", "ctaPlacement", "density", "motionTier"];
      const matches = traits.reduce((count, trait) => count + Number(candidateArm[trait] === arm[trait]), 0);
      const similarity = Math.pow(matches / 4, 2);
      const local = contextKey ? decayPosterior(policy.contextPosteriors[contextKey]?.[arm.id], now, policy.decayFactor) : void 0;
      const localPulls = local ? Math.max(0, local.alpha + local.beta - 2) : 0;
      const posterior = localPulls > 0 ? local : decayPosterior(policy.globalPriors[arm.id], now, policy.decayFactor);
      const pulls = posterior ? Math.min(20, Math.max(0, posterior.alpha + posterior.beta - 2)) : 0;
      const weight = similarity * pulls;
      if (weight <= 0 || !posterior) continue;
      weightSum += weight;
      successWeight += weight * ((posterior.alpha - 1) / Math.max(1e-12, posterior.alpha + posterior.beta - 2));
    }
    if (weightSum <= 0) return { armId: candidateArm.id, alpha: 1, beta: 1, updatedAt: now };
    const pseudoPulls = Math.min(2, weightSum);
    const rate = Math.max(0, Math.min(1, successWeight / weightSum));
    return { armId: candidateArm.id, alpha: 1 + pseudoPulls * rate, beta: 1 + pseudoPulls * (1 - rate), updatedAt: now };
  }
  function selectDominatedPruneIds(arms, policy, options = {}) {
    const maxPoolSize = options.maxPoolSize ?? 8;
    if (arms.length < maxPoolSize) return [];
    const now = options.now ?? Date.now();
    const mature = arms.map((arm, index) => {
      const local = options.contextKey ? decayPosterior(policy.contextPosteriors[options.contextKey]?.[arm.id], now, policy.decayFactor) : void 0;
      const localPulls = local ? local.alpha + local.beta - 2 : 0;
      const raw = localPulls > 0 ? local : policy.globalPriors[arm.id];
      const posterior = decayPosterior(raw, now, policy.decayFactor);
      return { arm, index, posterior, bounds: posterior ? credibleBounds(posterior) : void 0, pulls: posterior ? posterior.alpha + posterior.beta - 2 : 0 };
    }).filter((item) => item.index > 0 && item.posterior && item.bounds && item.pulls + 1e-3 >= MIN_PULLS_BEFORE_PRUNE);
    const weakest = mature.sort((a, b) => a.bounds.upper95 - b.bounds.upper95 || a.index - b.index)[0];
    if (!weakest) return [];
    const matureLeader = mature.filter((item) => item.arm.id !== weakest.arm.id).sort((a, b) => b.bounds.lower95 - a.bounds.lower95)[0];
    return (matureLeader ? weakest.bounds.upper95 < matureLeader.bounds.lower95 : weakest.bounds.upper95 < 0.25) ? [weakest.arm.id] : [];
  }
  function admitVerifiedArms(input) {
    const now = input.now ?? Date.now();
    const maxPoolSize = input.maxPoolSize ?? 8;
    let arms = [...input.arms];
    let policy = input.policy;
    const admittedArmIds = [];
    const pruned = /* @__PURE__ */ new Set();
    const seen = new Set(arms.map((arm) => arm.id));
    const clean = (ids) => {
      const globalPriors = Object.assign(/* @__PURE__ */ Object.create(null), policy.globalPriors);
      for (const id of ids) delete globalPriors[id];
      const contextPosteriors = /* @__PURE__ */ Object.create(null);
      for (const [key, row] of Object.entries(policy.contextPosteriors)) {
        const safeRow = Object.assign(/* @__PURE__ */ Object.create(null), row);
        for (const id of ids) delete safeRow[id];
        contextPosteriors[key] = safeRow;
      }
      policy = { ...policy, globalPriors, contextPosteriors };
    };
    for (const candidate of input.candidates) {
      if (seen.has(candidate.id)) continue;
      if (arms.length >= maxPoolSize) {
        const ids = selectDominatedPruneIds(arms, policy, { maxPoolSize, now, contextKey: input.contextKey });
        if (!ids.length) continue;
        const removed = new Set(ids);
        ids.forEach((id) => pruned.add(id));
        arms = arms.filter((arm) => !removed.has(arm.id));
        clean(removed);
      }
      const prior = computeWarmStartPrior(candidate, arms, policy, now, input.contextKey);
      arms.push(candidate);
      seen.add(candidate.id);
      admittedArmIds.push(candidate.id);
      const globalPriors = Object.assign(/* @__PURE__ */ Object.create(null), policy.globalPriors, { [candidate.id]: prior });
      policy = { ...policy, globalPriors };
    }
    return { arms, policy, admittedArmIds, prunedArmIds: [...pruned] };
  }

  // src/engine/regionalEvents.ts
  var palettes = {
    india: { background: "#fffaf0", foreground: "#2b1808", accent: "#92400e", ctaBackground: "#92400e", ctaForeground: "#ffffff" },
    indiaFestive: { background: "#1a1207", foreground: "#fef3c7", accent: "#f59e0b", ctaBackground: "#d97706", ctaForeground: "#140d04" },
    ice: { background: "#f0f9ff", foreground: "#0c1b2a", accent: "#0369a1", ctaBackground: "#0c4a6e", ctaForeground: "#ffffff" },
    arctic: { background: "#081421", foreground: "#e0f2fe", accent: "#38bdf8", ctaBackground: "#0369a1", ctaForeground: "#ffffff" },
    editorial: { background: "#f8fafc", foreground: "#0f172a", accent: "#4338ca", ctaBackground: "#312e81", ctaForeground: "#ffffff" },
    holiday: { background: "#0b1623", foreground: "#ecfdf5", accent: "#10b981", ctaBackground: "#4338ca", ctaForeground: "#ffffff" },
    sakura: { background: "#fffaf0", foreground: "#35213b", accent: "#704264", ctaBackground: "#5b3159", ctaForeground: "#fffaf0" },
    harvest: { background: "#fffaf0", foreground: "#422006", accent: "#92400e", ctaBackground: "#92400e", ctaForeground: "#fffaf0" }
  };
  var months = {
    IN: [["New Year"], ["Spring Festival"], ["Holi", "diya"], ["Spring Offers"], ["Summer Season", "sun"], ["Monsoon Season"], ["Monsoon Season"], ["Independence Week", "sun"], ["Ganesh & Festive Season", "diya"], ["Diwali Season", "diya"], ["Festive Finale", "lantern"], ["Year End", "lantern"]],
    JP: [["New Year"], ["Late Winter", "frost"], ["Early Sakura", "sakura"], ["Sakura Season", "sakura"], ["Golden Week", "sun"], ["Rainy Season"], ["Tanabata Summer", "lantern"], ["Obon Summer", "lantern"], ["Autumn Leaves", "market"], ["Harvest Season", "market"], ["Late Autumn"], ["Winter Illumination", "frost"]],
    US: [["New Year"], ["Winter Season", "frost"], ["Spring Kickoff", "sun"], ["Spring Blooms", "sun"], ["Memorial Spring"], ["Early Summer", "sun"], ["Independence Week", "sun"], ["Late Summer"], ["Fall Harvest", "market"], ["Autumn Halloween", "lantern"], ["Thanksgiving Week", "market"], ["Holiday Season", "frost"]],
    DE: [["New Year"], ["Carnival Season", "lantern"], ["Early Spring"], ["Spring Easter", "sun"], ["Spring Finale"], ["Midsummer", "sun"], ["Summer Travel"], ["Late Summer"], ["Autumn Harvest", "market"], ["Oktoberfest Season", "market"], ["St. Martin & Lantern", "lantern"], ["Winter Market", "frost"]],
    RU: [["Frost & New Year", "frost"], ["Late Winter", "frost"], ["Maslenitsa Spring", "sun"], ["Spring Thaw", "sun"], ["May Spring Week", "sun"], ["White Nights", "sun"], ["Midsummer", "sun"], ["Harvest Month", "market"], ["Golden Autumn", "market"], ["Late Autumn"], ["Early Frost", "frost"], ["Frost Season", "frost"]]
  };
  var motifFor = (region, month, specified) => specified ?? (region === "IN" ? "diya" : region === "RU" ? "frost" : month >= 9 ? "market" : "sun");
  var REGIONAL_EVENTS = Object.keys(months).flatMap((region) => months[region].map(([name, specifiedMotif], index) => {
    const month = index + 1;
    const motif = motifFor(region, month, specifiedMotif);
    const theme = region === "IN" ? [3, 8, 9, 10, 11, 12].includes(month) ? palettes.indiaFestive : palettes.india : region === "JP" && motif === "sakura" ? palettes.sakura : motif === "market" && (region === "DE" || region === "US") ? palettes.harvest : region === "RU" || region === "JP" ? [1, 2, 12].includes(month) ? palettes.arctic : palettes.ice : [11, 12].includes(month) ? palettes.holiday : palettes.editorial;
    return { id: `${region.toLowerCase()}-${month}`, region, month, name, theme, festivalTag: `${region.toLowerCase()}-${month}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`, motif, callout: `${name} inspiration for ${region}`, illustrative: true };
  }));
  function resolveRegionalEvent(region, now = Date.now(), timeZone) {
    const date = typeof now === "number" ? new Date(now) : now;
    if (!Number.isFinite(date.getTime())) return void 0;
    let month;
    try {
      const parts = new Intl.DateTimeFormat("en", { month: "numeric", ...timeZone ? { timeZone } : {} }).formatToParts(date);
      month = Number(parts.find((part) => part.type === "month")?.value);
    } catch {
      return void 0;
    }
    return REGIONAL_EVENTS.find((event) => event.region === region && event.month === month);
  }

  // src/sdk/domMutator.ts
  var states = /* @__PURE__ */ new WeakMap();
  function recordAttribute(state, element, name) {
    if (!state.attributes.some((item) => item.element === element && item.name === name)) state.attributes.push({ element, name, existed: element.hasAttribute(name), value: element.getAttribute(name) });
  }
  function recordStyle(state, element, property) {
    if (!state.styles.some((item) => item.element === element && item.property === property)) state.styles.push({ element, property, value: element.style.getPropertyValue(property), priority: element.style.getPropertyPriority(property) });
  }
  function setAttribute(state, element, name, value) {
    recordAttribute(state, element, name);
    element.setAttribute(name, value);
  }
  function setStyle(state, element, property, value) {
    recordStyle(state, element, property);
    element.style.setProperty(property, value);
  }
  function setText(state, element, value) {
    if (!state.text.some((item) => item.element === element)) state.text.push({ element, value: element.textContent ?? "" });
    element.textContent = value;
  }
  function applyVariantToDOM(root, arm, ast, env) {
    const verified = verificationGate.verify(ast, arm, env);
    if (!verified.accepted) return { applied: false, reason: verified.issues.map((issue) => issue.message).join(" ") };
    const state = states.get(root) ?? { attributes: [], styles: [], text: [], insertedNodes: [] };
    states.set(root, state);
    const nowMs = env.simulatedNow ?? Date.now();
    const p = arm.themePalette;
    for (const [property, value] of [["--dyno-bg", p.background], ["--dyno-fg", p.foreground], ["--dyno-accent", p.accent], ["--dyno-cta-bg", p.ctaBackground], ["--dyno-cta-fg", p.ctaForeground], ["--dyno-density", arm.density], ["--dyno-layout", arm.layoutMode]]) setStyle(state, root, property, value);
    setAttribute(state, root, "data-dyno-layout", arm.layoutMode);
    setAttribute(state, root, "data-dyno-motion", verified.effectiveMotionTier ?? arm.motionTier);
    setAttribute(state, root, "data-dyno-cta-placement", arm.ctaPlacement);
    setAttribute(state, root, "data-dyno-density", arm.density);
    const regionalEvent = resolveRegionalEvent(env.context.region, nowMs, env.localTimeZone);
    if (regionalEvent) {
      setAttribute(state, root, "data-dyno-region-event", regionalEvent.id ?? `${regionalEvent.region}-${regionalEvent.month}`);
      setAttribute(state, root, "data-dyno-region-event-name", regionalEvent.name);
      const eventTheme = regionalEvent.theme;
      for (const [property, value] of [["--dyno-event-bg", eventTheme.background], ["--dyno-event-fg", eventTheme.foreground], ["--dyno-event-accent", eventTheme.accent], ["--dyno-event-cta-bg", eventTheme.ctaBackground], ["--dyno-event-cta-fg", eventTheme.ctaForeground]]) setStyle(state, root, property, value);
      const slot = root.querySelector("[data-dyno-festival-slot]");
      if (slot && !slot.querySelector("[data-dyno-festival-card]")) {
        const card = document.createElement("section");
        card.setAttribute("data-dyno-festival-card", "true");
        card.setAttribute("data-dyno-motif", regionalEvent.motif);
        card.setAttribute("data-dyno-motion", verified.effectiveMotionTier ?? arm.motionTier);
        card.style.cssText = "display:flex;align-items:center;gap:12px;padding:14px 16px;border:1px solid var(--dyno-event-accent,var(--dyno-accent));border-radius:12px;background:var(--dyno-event-bg,var(--dyno-bg));color:var(--dyno-event-fg,var(--dyno-fg));box-shadow:0 2px 8px rgb(0 0 0 / 8%);transition:opacity 160ms ease,transform 160ms ease";
        if (verified.effectiveMotionTier === "static-lite") card.style.transition = "none";
        const icon = document.createElement("span");
        icon.setAttribute("aria-hidden", "true");
        icon.style.cssText = "display:grid;place-items:center;width:36px;height:36px;flex:none;color:var(--dyno-event-accent)";
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 40 40");
        svg.setAttribute("width", "32");
        svg.setAttribute("height", "32");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.5");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        const paths = { diya: ["M8 25h24c-2 6-6 9-12 9S10 31 8 25Z", "M14 21c2-2 3-5 2-8 4 2 5 5 4 8", "M23 21c-1-3 0-6 3-9 0 4 1 6 3 9"], sakura: ["M20 7c3 4 3 6 0 8-3-2-3-4 0-8Z", "M33 17c-3 4-5 5-8 2 1-4 4-5 8-2Z", "M28 31c-5-1-7-2-6-6 4-1 6 1 6 6Z", "M12 31c0-5 1-7 5-7 2 4 0 6-5 7Z", "M7 17c4-3 6-3 8 0-2 4-4 3-8 0Z", "M20 14v12"], frost: ["M20 6v28", "M8 13l24 14", "M8 27l24-14", "M16 10l4 4 4-4", "M16 30l4-4 4 4"], lantern: ["M14 10h12l3 5v15H11V15l3-5Z", "M14 10c0-4 12-4 12 0", "M20 15v10", "M17 34h6"], market: ["M9 17h22l-2 17H11L9 17Z", "M8 17l3-9h18l3 9", "M15 17v17", "M24 17v17"], sun: ["M20 11a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M20 4v3", "M20 33v3", "M4 20h3", "M33 20h3", "M9 9l2 2", "M29 29l2 2", "M31 9l-2 2", "M11 29l-2 2"] };
        for (const d of paths[regionalEvent.motif]) {
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", d);
          svg.appendChild(path);
        }
        icon.appendChild(svg);
        const copy = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = regionalEvent.name;
        title.style.cssText = "display:block;font-size:15px;line-height:1.35";
        const detail = document.createElement("span");
        detail.textContent = regionalEvent.callout;
        detail.style.cssText = "display:block;margin-top:3px;font-size:13px;line-height:1.45;opacity:.92";
        copy.append(title, detail);
        card.append(icon, copy);
        slot.appendChild(card);
        state.insertedNodes.push(card);
      }
    }
    const firstSection = root.querySelector("[data-dyno-section]");
    const host = firstSection?.parentElement ?? root;
    if (!host.matches("[data-dyno-lock], form, canvas, video")) {
      const display = getComputedStyle(host).display || host.style.display;
      if (!["flex", "inline-flex", "grid", "inline-grid"].includes(display)) {
        setStyle(state, host, "display", "flex");
        setStyle(state, host, "flex-direction", "column");
      }
    }
    const order = new Map(arm.sectionOrder.map((id, index) => [id, index]));
    for (const section2 of ast.sections) {
      if (section2.locked || section2.kind === "locked-scene") continue;
      const selectorId2 = section2.id.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      const nodes = root.querySelectorAll(`[data-dyno-section="${selectorId2}"]`);
      for (const node of nodes) {
        setAttribute(state, node, "data-dyno-motion", verified.effectiveMotionTier ?? arm.motionTier);
        setAttribute(state, node, "data-dyno-cta-placement", arm.ctaPlacement);
        if (order.has(section2.id)) {
          recordStyle(state, node, "order");
          node.style.order = String(order.get(section2.id));
        }
        if (arm.collapsedIds.includes(section2.id) && section2.kind !== "cta" && !section2.required) {
          setAttribute(state, node, "data-dyno-collapsed", "true");
          setStyle(state, node, "display", "none");
        }
      }
    }
    const firstSectionIndex = Array.from(host.children).findIndex((item) => item instanceof HTMLElement && item.hasAttribute("data-dyno-section"));
    for (const [index, sibling] of Array.from(host.children).entries()) {
      if (!(sibling instanceof HTMLElement) || sibling.hasAttribute("data-dyno-section") || sibling.hasAttribute("data-dyno-lock")) continue;
      setStyle(state, sibling, "order", String(index < firstSectionIndex ? -1 : ast.sections.length + 1));
    }
    for (const [key, value] of Object.entries(arm.copyOverrides ?? {})) {
      const dot = key.lastIndexOf(".");
      const sectionId2 = key.slice(0, dot);
      const field = key.slice(dot + 1);
      if (field !== "heading" && field !== "text") continue;
      const section2 = ast.sections.find((item) => item.id === sectionId2);
      if (!section2 || section2.locked || section2.kind === "locked-scene") continue;
      const escapedId = sectionId2.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      const sectionEl = root.querySelector(`[data-dyno-section="${escapedId}"]`);
      const node = sectionEl?.querySelector(field === "heading" ? "h1,h2,h3,h4,h5,h6" : "p") ?? null;
      if (node) setText(state, node, value);
    }
    return { applied: true };
  }
  function restoreDOMState(root) {
    const state = states.get(root);
    if (!state) return;
    for (const node of state.insertedNodes) node.remove();
    for (const record of state.text) record.element.textContent = record.value;
    for (const record of state.styles) {
      if (record.value || record.priority) record.element.style.setProperty(record.property, record.value, record.priority);
      else record.element.style.removeProperty(record.property);
    }
    for (const record of state.attributes) {
      if (record.existed) record.element.setAttribute(record.name, record.value ?? "");
      else record.element.removeAttribute(record.name);
    }
    states.delete(root);
  }

  // src/sdk/engagement.ts
  function sectionId(element) {
    return element.closest("[data-dyno-section]")?.dataset.dynoSection ?? element.getAttribute("data-dyno-section") ?? "root";
  }
  function selectorId(value) {
    return value.replace(/[^A-Za-z0-9_-]/g, (character) => `\\${character}`);
  }
  function createEngagementTracker(root, options = {}) {
    const listeners = /* @__PURE__ */ new Set();
    const cleanups = [];
    let started = false;
    let clicked = false;
    let active = false;
    let bounced = false;
    let bounceTimer;
    const now = options.now ?? Date.now;
    const emit = (event) => listeners.forEach((listener) => listener(event));
    const observe = options.intersectionObserver ?? globalThis.IntersectionObserver;
    const recordBounce = () => {
      if (bounced || clicked) return;
      bounced = true;
      emit({ type: "bounce", sectionId: "root", timestamp: now() });
    };
    const start = () => {
      if (started) return;
      started = true;
      clicked = false;
      active = false;
      bounced = false;
      const marked = Array.from(root.querySelectorAll("[data-dyno-cta]"));
      const ctas = marked.length ? marked : options.primaryCtaId ? Array.from(root.querySelectorAll(`[data-dyno-section="${selectorId(options.primaryCtaId)}"] a[href], [data-dyno-section="${selectorId(options.primaryCtaId)}"] button`)) : [];
      for (const cta of ctas) {
        const handler = () => {
          clicked = true;
          if (bounceTimer !== void 0) globalThis.clearTimeout(bounceTimer);
          bounceTimer = void 0;
          emit({ type: "cta-click", sectionId: sectionId(cta), timestamp: now() });
        };
        cta.addEventListener("click", handler);
        cleanups.push(() => cta.removeEventListener("click", handler));
      }
      const targets = Array.from(root.querySelectorAll("[data-dyno-section], [data-dyno-cta]"));
      const visible = (target) => {
        active = true;
        emit({ type: target.matches("[data-dyno-cta]") ? "cta-visible" : "section-visible", sectionId: sectionId(target), timestamp: now() });
      };
      if (observe) {
        const observer = new observe((entries) => entries.forEach((entry) => {
          if (entry.isIntersecting) visible(entry.target);
        }), { threshold: 0.1 });
        targets.forEach((target) => observer.observe(target));
        cleanups.push(() => observer.disconnect());
      } else targets.forEach(visible);
      const doc = root.ownerDocument;
      if (doc) {
        const visibility = () => {
          if (doc.visibilityState === "hidden" && active && !clicked) {
            if (bounceTimer !== void 0) globalThis.clearTimeout(bounceTimer);
            bounceTimer = globalThis.setTimeout(recordBounce, Math.max(0, options.bounceAfterMs ?? 5e3));
          } else if (doc.visibilityState === "visible") {
            if (bounceTimer !== void 0) globalThis.clearTimeout(bounceTimer);
            bounceTimer = void 0;
          }
        };
        const pagehide = () => {
          if (!clicked) recordBounce();
        };
        doc.addEventListener("visibilitychange", visibility);
        globalThis.addEventListener?.("pagehide", pagehide);
        cleanups.push(() => {
          doc.removeEventListener("visibilitychange", visibility);
          globalThis.removeEventListener?.("pagehide", pagehide);
        });
      }
    };
    const stop = () => {
      while (cleanups.length) cleanups.pop()?.();
      if (bounceTimer !== void 0) globalThis.clearTimeout(bounceTimer);
      bounceTimer = void 0;
      started = false;
    };
    return { start, stop, subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    } };
  }

  // src/sdk/session.ts
  var storageKey = (siteId = "default") => `dyno-dan-selection:${encodeURIComponent(siteId || "default")}`;
  function storage() {
    try {
      return globalThis.sessionStorage;
    } catch {
      return void 0;
    }
  }
  var newSessionId = () => globalThis.crypto?.randomUUID?.() ?? `session-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  function readSessionSelection(siteId = "default") {
    try {
      const raw = storage()?.getItem(storageKey(siteId));
      if (!raw) return void 0;
      const value = JSON.parse(raw);
      if (!value || typeof value !== "object") return void 0;
      const item = value;
      return typeof item.armId === "string" && typeof item.policyVersion === "number" && typeof item.contextKey === "string" ? { armId: item.armId, policyVersion: item.policyVersion, contextKey: item.contextKey, ...typeof item.sessionId === "string" ? { sessionId: item.sessionId } : {}, ...typeof item.sessionToken === "string" ? { sessionToken: item.sessionToken } : {}, rewardState: item.rewardState === "bounced" || item.rewardState === "converted" ? item.rewardState : item.rewarded ? "converted" : "none", rewarded: Boolean(item.rewarded), ...isValidMutationArmShape(item.arm) ? { arm: item.arm } : {}, ...typeof item.goalName === "string" ? { goalName: item.goalName } : {}, ...typeof item.goalValue === "number" && Number.isFinite(item.goalValue) ? { goalValue: item.goalValue } : {} } : void 0;
    } catch {
      return void 0;
    }
  }
  function writeSessionSelection(selection, siteId = "default") {
    try {
      const normalized = { ...selection, sessionId: selection.sessionId ?? newSessionId(), rewardState: selection.rewardState ?? (selection.rewarded ? "converted" : "none") };
      storage()?.setItem(storageKey(siteId), JSON.stringify({ ...normalized, rewarded: normalized.rewardState === "converted" }));
      return true;
    } catch {
      return false;
    }
  }
  function clearSessionSelection(siteId = "default") {
    try {
      storage()?.removeItem(storageKey(siteId));
    } catch {
    }
  }
  var getSessionSelection = readSessionSelection;
  var setSessionSelection = writeSessionSelection;
  var readStickySelection = readSessionSelection;
  var writeStickySelection = writeSessionSelection;
  var clearStickySelection = clearSessionSelection;

  // src/sdk/remoteSync.ts
  var request = async (path, init = {}, options = {}) => {
    const controller = new AbortController();
    const timer = globalThis.setTimeout(() => controller.abort(), options.timeoutMs ?? 1500);
    try {
      const headers = new Headers({ "content-type": "application/json", ...init.headers });
      if (options.adminToken) headers.set("x-dyno-admin-token", options.adminToken);
      const response = await (options.fetch ?? globalThis.fetch)(`${options.baseUrl ?? ""}${path}`, { ...init, signal: controller.signal, headers, ...options.keepalive ? { keepalive: true } : {} });
      if (!response.ok) return void 0;
      return await response.json();
    } catch {
      return void 0;
    } finally {
      globalThis.clearTimeout(timer);
    }
  };
  var fetchRemotePolicy = (siteId, options) => request(options?.endpoint ?? `/api/policy?siteId=${encodeURIComponent(siteId)}`, {}, options);
  var sendRemoteReward = async (payload, options = {}) => {
    const result = await request(options.endpoint ?? "/api/reward", { method: "POST", body: JSON.stringify(payload), headers: payload.sessionToken ? { "x-dyno-session-token": payload.sessionToken } : void 0 }, options);
    if (result) return result;
    const sameOrigin = typeof location !== "undefined" && new URL(`${options.baseUrl ?? ""}/api/reward`, location.href).origin === location.origin;
    if (options.keepalive && sameOrigin && typeof navigator !== "undefined" && "sendBeacon" in navigator) {
      const accepted = navigator.sendBeacon("/api/reward", new Blob([JSON.stringify(payload)], { type: "application/json" }));
      return { accepted };
    }
    return { accepted: false };
  };
  var admitRemoteArm = (payload, options) => request("/api/arms/admit", { method: "POST", body: JSON.stringify(payload) }, options).then((result) => result?.accepted ?? false);
  var resetRemotePolicy = (siteId, options) => request(`/api/reset`, { method: "POST", body: JSON.stringify({ siteId }) }, options);

  // src/adapters/contextSignals.ts
  function regionFromSignals(timeZone, language) {
    const zone = timeZone.toLowerCase();
    const value = (language ?? "").toLowerCase();
    if (zone.includes("kolkata") || zone.includes("calcutta") || value.startsWith("hi") || value.startsWith("en-in")) return "IN";
    if (zone.includes("moscow") || value.startsWith("ru")) return "RU";
    if (zone.includes("berlin") || value.startsWith("de")) return "DE";
    if (zone.includes("tokyo") || value.startsWith("ja")) return "JP";
    return "US";
  }
  function regionFromLanguage(language) {
    return regionFromSignals("", language);
  }
  function readNetwork() {
    try {
      const connection = globalThis.navigator?.connection;
      return connection?.effectiveType && ["slow-2g", "2g", "3g"].includes(connection.effectiveType) ? "slow" : "fast";
    } catch {
      return "fast";
    }
  }
  function readReducedMotion() {
    try {
      return globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    } catch {
      return false;
    }
  }
  function readVisitorType() {
    try {
      const type = globalThis.sessionStorage?.getItem("dyno-dan-session-visitor-type");
      if (type === "new" || type === "returning") return type;
    } catch {
    }
    try {
      return globalThis.localStorage?.getItem("dyno-dan-visitor-seen") === "1" ? "returning" : "new";
    } catch {
      return "new";
    }
  }
  function detectBrowserContext() {
    const width = typeof globalThis.innerWidth === "number" ? globalThis.innerWidth : 1024;
    const hour = (/* @__PURE__ */ new Date()).getHours();
    return { region: regionFromLanguage(globalThis.navigator?.language), device: width < 768 ? "mobile" : "desktop", timeBucket: hour >= 6 && hour < 18 ? "day" : "night", visitorType: readVisitorType(), network: readNetwork(), reducedMotionPref: readReducedMotion() };
  }

  // src/sdk/simulation.ts
  var SIMULATION_PARAM_KEYS = ["dyno_region", "dyno_date", "dyno_time", "dyno_device", "dyno_network", "dyno_motion"];
  var REGIONS = ["RU", "IN", "US", "DE", "JP"];
  var DEVICES = ["mobile", "desktop"];
  var NETWORKS = ["fast", "slow"];
  var SIMULATION_TIME_ZONE = "UTC";
  var isoDate = /^(\d{4})-(\d{2})-(\d{2})$/;
  var clock = /^([01]\d|2[0-3]):([0-5]\d)$/;
  function validDate(value) {
    const match = value ? isoDate.exec(value) : null;
    if (!match) return void 0;
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    if (year < 2e3 || year > 2100) return void 0;
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? value : void 0;
  }
  var pick = (value, allowed) => {
    const normalized = value?.trim();
    const found = allowed.find((item) => item.toLowerCase() === normalized?.toLowerCase());
    return found;
  };
  function parseSimulationParams(search, now = Date.now()) {
    let params;
    try {
      params = new URLSearchParams(search);
    } catch {
      return { active: false, overrides: {} };
    }
    const overrides = {};
    const region = pick(params.get("dyno_region")?.toUpperCase() ?? null, REGIONS);
    if (region) overrides.region = region;
    const date = validDate(params.get("dyno_date"));
    if (date) overrides.date = date;
    const time = clock.test(params.get("dyno_time") ?? "") ? params.get("dyno_time") : void 0;
    if (time) overrides.time = time;
    const device = pick(params.get("dyno_device"), DEVICES);
    if (device) overrides.device = device;
    const network = pick(params.get("dyno_network"), NETWORKS);
    if (network) overrides.network = network;
    const motion = params.get("dyno_motion");
    if (motion === "reduced") overrides.reducedMotion = true;
    else if (motion === "motion") overrides.reducedMotion = false;
    const active = Object.keys(overrides).length > 0;
    if (!active) return { active, overrides };
    return { active, overrides, ...overrides.date || overrides.time ? { simulatedNow: simulatedEpoch(overrides, now) } : {} };
  }
  function simulatedEpoch(overrides, now = Date.now()) {
    const base = new Date(now);
    const [year, month, day] = overrides.date ? overrides.date.split("-").map(Number) : [base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate()];
    const [hour, minute] = overrides.time ? overrides.time.split(":").map(Number) : [base.getUTCHours(), base.getUTCMinutes()];
    return Date.UTC(year, month - 1, day, hour, minute);
  }
  function applySimulation(context, simulation) {
    if (!simulation.active) return context;
    const { region, device, network, time, reducedMotion } = simulation.overrides;
    const hour = time ? Number(time.slice(0, 2)) : void 0;
    return {
      ...context,
      ...region ? { region } : {},
      ...device ? { device } : {},
      ...network ? { network } : {},
      ...reducedMotion !== void 0 ? { reducedMotionPref: reducedMotion } : {},
      ...hour !== void 0 ? { timeBucket: hour >= 6 && hour < 18 ? "day" : "night" } : {}
    };
  }
  function buildSimulationUrl(target, overrides) {
    let url;
    try {
      url = new URL(target);
    } catch {
      return void 0;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") return void 0;
    for (const key of SIMULATION_PARAM_KEYS) url.searchParams.delete(key);
    if (overrides.region) url.searchParams.set("dyno_region", overrides.region);
    if (overrides.date && validDate(overrides.date)) url.searchParams.set("dyno_date", overrides.date);
    if (overrides.time && clock.test(overrides.time)) url.searchParams.set("dyno_time", overrides.time);
    if (overrides.device) url.searchParams.set("dyno_device", overrides.device);
    if (overrides.network) url.searchParams.set("dyno_network", overrides.network);
    if (overrides.reducedMotion !== void 0) url.searchParams.set("dyno_motion", overrides.reducedMotion ? "reduced" : "motion");
    return url.toString();
  }
  function stripSimulationParams(href) {
    try {
      const url = new URL(href);
      for (const key of SIMULATION_PARAM_KEYS) url.searchParams.delete(key);
      return url.toString();
    } catch {
      return href;
    }
  }
  var simulationStickyId = (siteId, simulation) => simulation.active ? `${siteId}::simulated` : siteId;

  // src/sdk/exporter.ts
  function safeArm(arm) {
    return { id: arm.id, layoutMode: arm.layoutMode, sectionOrder: [...arm.sectionOrder], collapsedIds: [...arm.collapsedIds], ctaPlacement: arm.ctaPlacement, themePalette: { ...arm.themePalette }, density: arm.density, motionTier: arm.motionTier, ...arm.copyOverrides ? { copyOverrides: { ...arm.copyOverrides } } : {} };
  }
  function exportPolicyJSON(policy, eligibleArms, targetSiteId) {
    const arms = eligibleArms.filter((arm) => arm.id && arm.sectionOrder.every((id) => typeof id === "string") && Object.values(arm.copyOverrides ?? {}).every((value) => typeof value === "string" && !/^(javascript|data|vbscript):/i.test(value)));
    const clean = { targetSiteId, version: policy.version, decayFactor: policy.decayFactor, eligibleArms: arms.map(safeArm), globalPriors: Object.fromEntries(Object.entries(policy.globalPriors).map(([id, posterior]) => [id, { armId: posterior.armId, alpha: posterior.alpha, beta: posterior.beta, updatedAt: posterior.updatedAt }])), contextPosteriors: Object.fromEntries(Object.entries(policy.contextPosteriors).map(([key, posteriors]) => [key, Object.fromEntries(Object.entries(posteriors).map(([id, posterior]) => [id, { armId: posterior.armId, alpha: posterior.alpha, beta: posterior.beta, updatedAt: posterior.updatedAt }]))])), linksAreSafe: true };
    return JSON.stringify(clean);
  }
  function generateEmbedSnippet(options) {
    const site = options.targetSiteId.replace(/["<>]/g, "");
    const browserOrigin = typeof globalThis.location !== "undefined" && /^https?:/i.test(globalThis.location.origin) ? globalThis.location.origin : "";
    const baseUrl = (options.baseUrl ?? browserOrigin).replace(/\/+$/, "");
    const sdk = (options.sdkUrl ?? `${baseUrl}/dyno-sdk.global.js`).replace(/["<>]/g, "");
    const policy = (options.policyUrl ?? `${baseUrl}/api/policy?siteId=${encodeURIComponent(site)}`).replace(/["<>]/g, "");
    const name = (options.globalName ?? "DynoDan").replace(/[^A-Za-z0-9_$]/g, "");
    return `<script src="${sdk}" data-dyno-policy="${policy}" data-dyno-site="${site}" data-dyno-global="${name}"><\/script>`;
  }
  function buildAntiFlickerSnippet(timeoutMs = 1500) {
    const timeout = Math.max(0, Math.min(1e4, Math.floor(timeoutMs)));
    return `<style>html.dyno-pending body{visibility:hidden}</style><script>(function(){var d=document.documentElement,t=${timeout};d.classList.add('dyno-pending');var done=function(){d.classList.remove('dyno-pending');};var o=new MutationObserver(function(){if(document.querySelector('[data-dyno-layout]')){o.disconnect();done();}});o.observe(d,{subtree:true,attributes:true,attributeFilter:['data-dyno-layout']});setTimeout(function(){o.disconnect();done();},t);})();<\/script>`;
  }
  function parseSimulationOverrides(search, timeZone) {
    const parsed = parseSimulationParams(search);
    const result = {
      simulated: parsed.active,
      ...parsed.overrides.region ? { region: parsed.overrides.region } : {},
      ...parsed.overrides.device ? { device: parsed.overrides.device } : {},
      ...parsed.overrides.network ? { network: parsed.overrides.network } : {},
      ...parsed.overrides.reducedMotion !== void 0 ? { reducedMotionPref: parsed.overrides.reducedMotion } : {}
    };
    const { date, time } = parsed.overrides;
    if (date || time) {
      const localDate = Object.fromEntries(new Intl.DateTimeFormat("en", { timeZone: safeTimeZone(timeZone), year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(/* @__PURE__ */ new Date()).map((part) => [part.type, part.value]));
      const wallDate = date ?? `${localDate.year}-${localDate.month}-${localDate.day}`;
      const wallTime = time ?? "12:00";
      const [year, month, day] = wallDate.split("-").map(Number);
      const [hour, minute] = wallTime.split(":").map(Number);
      const wallUtc = Date.UTC(year, month - 1, day, hour, minute);
      let instant = wallUtc;
      try {
        const zone = safeTimeZone(timeZone);
        for (let i = 0; i < 3; i++) {
          const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(instant));
          const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
          const renderedUtc = Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day), Number(values.hour), Number(values.minute));
          instant += wallUtc - renderedUtc;
        }
      } catch {
        instant = wallUtc;
      }
      if (Number.isFinite(instant)) {
        result.simulatedNow = instant;
        result.timeBucket = hour >= 6 && hour < 18 ? "day" : "night";
      }
    }
    return result;
  }
  function safeTimeZone(timeZone) {
    try {
      new Intl.DateTimeFormat("en", { timeZone }).format(0);
      return timeZone;
    } catch {
      return "UTC";
    }
  }
  function hasFreshSessionToken(token) {
    if (!token) return false;
    try {
      const [payload] = token.split(".");
      if (!payload) return false;
      const decoded = JSON.parse(globalThis.atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
      return typeof decoded.exp === "number" && Number.isFinite(decoded.exp) && decoded.exp > Date.now();
    } catch {
      return false;
    }
  }
  function inferSectionKind(element, isCta) {
    if (element.hasAttribute("data-dyno-lock") || /^(canvas|video|form)$/i.test(element.tagName)) return "locked-scene";
    if (isCta || /cta|call-to-action|signup|sign-up|contact/i.test(`${element.dataset.dynoKind ?? ""} ${element.className}`)) return "cta";
    const marker = `${element.dataset.dynoKind ?? ""} ${element.className} ${element.tagName}`.toLowerCase();
    if (/hero|banner|masthead|header/.test(marker)) return "hero";
    if (/feature|benefit/.test(marker)) return "features";
    if (/proof|testimonial|review|trust/.test(marker)) return "proof";
    if (/pricing|price|plan/.test(marker)) return "pricing";
    return "gallery";
  }
  function inferAstFromDOM(root, siteId) {
    const builtin = BUILTIN_TARGETS[siteId];
    if (builtin) return builtin;
    const sections = [];
    root.querySelectorAll("[data-dyno-section]").forEach((element, index) => {
      const id = element.dataset.dynoSection && /^[A-Za-z][\w.-]*$/.test(element.dataset.dynoSection) ? element.dataset.dynoSection : `section-${index + 1}`;
      const cta = Boolean(element.querySelector("[data-dyno-cta]"));
      const links = [];
      element.querySelectorAll("a[href]").forEach((link) => {
        if (isSafeHref(link.getAttribute("href") ?? "")) links.push({ href: link.getAttribute("href"), label: link.textContent?.trim() || "Learn more" });
      });
      const heading = element.querySelector("h1,h2,h3,h4,h5,h6")?.textContent?.trim();
      const text = Array.from(element.querySelectorAll("p")).map((node) => node.textContent?.trim()).filter(Boolean).join(" ");
      sections.push({ id, kind: inferSectionKind(element, cta), ...heading ? { heading } : {}, ...text ? { text } : {}, links, locked: element.hasAttribute("data-dyno-lock"), order: index, ...cta ? { required: true } : {} });
    });
    const primary = sections.find((section2) => section2.kind === "cta") ?? sections[0];
    if (primary) {
      primary.kind = "cta";
      primary.required = true;
    }
    return { siteId, title: root.getAttribute("aria-label") || document.title || "Target Website", sections, primaryCtaId: primary?.id ?? "", source: "custom-html", version: 1 };
  }
  function bootDynoFromScript(options = {}) {
    const script = options.script ?? (typeof document !== "undefined" ? document.currentScript : null);
    const siteId = options.siteId ?? script?.dataset.dynoSite ?? options.ast?.siteId ?? "default";
    const policyUrl = options.policyUrl ?? script?.dataset.dynoPolicy ?? `/api/policy?siteId=${encodeURIComponent(siteId)}`;
    const root = options.root ?? (typeof document !== "undefined" ? document.body : void 0);
    const baseUrl = typeof globalThis.location === "undefined" ? "" : (() => {
      try {
        const parsed = new URL(policyUrl, globalThis.location.href);
        return parsed.origin === globalThis.location.origin ? "" : parsed.origin;
      } catch {
        return "";
      }
    })();
    const simulation = options.allowSimulationParams !== false && typeof globalThis.location !== "undefined" ? parseSimulationParams(globalThis.location.search) : { active: false, overrides: {} };
    const timeZone = options.localTimeZone ?? options.environment?.localTimeZone ?? (Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    const urlSim = options.allowSimulationParams !== false && typeof globalThis.location !== "undefined" ? parseSimulationOverrides(globalThis.location.search, timeZone) : { simulated: false };
    const simulatedNow = options.simulatedNow ?? options.environment?.simulatedNow ?? urlSim.simulatedNow ?? simulation.simulatedNow;
    const context = { ...applySimulation(options.context ?? options.environment?.context ?? detectBrowserContext(), simulation), ...urlSim.region ? { region: urlSim.region } : {}, ...urlSim.device ? { device: urlSim.device } : {}, ...urlSim.network ? { network: urlSim.network } : {}, ...urlSim.timeBucket ? { timeBucket: urlSim.timeBucket } : {} };
    const stickyId = simulationStickyId(siteId, simulation);
    const result = { applied: false, context: { ...context, timeZone }, regionalEvent: resolveRegionalEvent(context.region, simulatedNow ?? Date.now(), simulatedNow !== void 0 && urlSim.simulatedNow === void 0 ? "UTC" : timeZone), simulated: Boolean(urlSim.simulated || options.simulatedNow !== void 0), ...simulation.active ? { simulation } : {}, exitSimulation: () => {
      clearStickySelection(stickyId);
      if (simulation.active && typeof globalThis.location !== "undefined") globalThis.location.assign(stripSimulationParams(globalThis.location.href));
    }, stop: () => void 0, openControl: async () => void 0, closeControl: () => void 0, mountControl: async () => () => void 0 };
    const controlOpenKey = `dyno-control-open:${encodeURIComponent(siteId)}`;
    let tracker;
    let stopped = false;
    let syncMode = "local-preview";
    let current;
    let activeAst;
    let activeEnvironment;
    let activePolicy;
    let activeArms = [];
    let controlLoad;
    let drawerCleanup;
    const controlCleanups = /* @__PURE__ */ new Set();
    const subscribers = /* @__PURE__ */ new Set();
    const activity = [];
    const recordActivity = (type, armId, reason) => {
      activity.push({ type, timestamp: Date.now(), ...armId ? { armId } : {}, ...reason ? { reason } : {} });
      if (activity.length > 20) activity.shift();
    };
    const controlEnabled = options.controlEnabled !== false && script?.dataset.dynoControl !== "off";
    const controlUrl = (() => {
      const scriptPath = script?.src && /dyno-sdk(?:\.global)?\.js(?:\?.*)?$/i.test(script.src) ? script.src.replace(/dyno-sdk(?:\.global)?\.js(?:\?.*)?$/i, "dyno-control.global.js") : "./dyno-control.global.js";
      const value = options.controlUrl ?? scriptPath;
      return isSafeHref(value) && value.trim() !== "#" ? value : void 0;
    })();
    let loaderElement;
    let loaderCleanup;
    let adminPolicyEndpoint = `/api/policy?siteId=${encodeURIComponent(siteId)}`;
    let rewardEndpoint = "/api/reward";
    const attachTracker = (ast) => {
      if (!root || tracker) return;
      tracker = createEngagementTracker(root, { primaryCtaId: ast.primaryCtaId });
      tracker.subscribe((item) => {
        if (item.type !== "cta-click" && item.type !== "bounce") return;
        const selection = readStickySelection(stickyId);
        if (!selection?.sessionId || !current || selection.rewardState === "converted") return;
        const reward = item.type === "cta-click" ? 1 : 0;
        const upgrade = reward === 1 && selection.rewardState === "bounced";
        if (reward === 0 && selection.rewardState === "bounced") return;
        writeStickySelection({ ...selection, rewardState: reward ? "converted" : "bounced", rewarded: Boolean(reward) }, stickyId);
        void sendRemoteReward({ siteId, context, armId: current.id, reward, sessionId: selection.sessionId, sessionToken: selection.sessionToken, ...upgrade ? { upgradeFromBounce: true } : {}, ...simulation.active ? { simulated: true } : {} }, { baseUrl, fetch: options.fetch, endpoint: rewardEndpoint, keepalive: item.type === "bounce" });
      });
      tracker.start();
    };
    const goalReward = (goalName, goalValue) => {
      if (!goalName.trim() || !current || !result.applied) return false;
      const selection = readStickySelection(stickyId);
      if (!selection?.sessionId || selection.rewardState === "converted") return false;
      const upgrade = selection.rewardState === "bounced";
      const updated = { ...selection, armId: current.id, arm: safeArm(current), rewardState: "converted", rewarded: true, goalName: goalName.trim(), ...typeof goalValue === "number" && Number.isFinite(goalValue) ? { goalValue } : {} };
      if (!writeStickySelection(updated, stickyId)) return false;
      result.session = readStickySelection(stickyId);
      recordActivity("goal-converted", current.id, goalName.trim());
      subscribers.forEach((listener) => listener());
      void sendRemoteReward({ siteId, context, armId: current.id, reward: 1, sessionId: selection.sessionId, sessionToken: selection.sessionToken, ...upgrade ? { upgradeFromBounce: true } : {}, ...simulation.active ? { simulated: true } : {}, goalName: goalName.trim(), ...typeof goalValue === "number" && Number.isFinite(goalValue) ? { goalValue } : {} }, { baseUrl, fetch: options.fetch, endpoint: rewardEndpoint });
      try {
        options.onGoal?.({ siteId, armId: current.id, goalName: goalName.trim(), ...typeof goalValue === "number" && Number.isFinite(goalValue) ? { goalValue } : {} });
      } catch {
      }
      return true;
    };
    result.trackGoal = goalReward;
    const loadControl = () => {
      if (controlLoad) return controlLoad;
      controlLoad = options.loadControl ? options.loadControl() : new Promise((resolve, reject) => {
        if (!controlUrl || typeof document === "undefined") {
          reject(new Error("Control panel URL is unavailable"));
          return;
        }
        const existing = globalThis.DynoDanControl;
        if (existing?.mount) {
          resolve({ mount: existing.mount });
          return;
        }
        const loader = document.createElement("script");
        loaderElement = loader;
        loader.src = controlUrl;
        loader.async = true;
        const cleanup = () => {
          loader.removeEventListener("load", onLoad);
          loader.removeEventListener("error", onError);
          loaderCleanup = void 0;
        };
        loaderCleanup = cleanup;
        const onLoad = () => {
          cleanup();
          const loaded = globalThis.DynoDanControl;
          if (loaded?.mount) resolve({ mount: loaded.mount });
          else reject(new Error("Control bundle did not register"));
        };
        const onError = () => {
          cleanup();
          loader.remove();
          reject(new Error("Control bundle failed to load"));
        };
        loader.addEventListener("load", onLoad);
        loader.addEventListener("error", onError);
        document.head.appendChild(loader);
      });
      return controlLoad;
    };
    const bridge = { getSnapshot: () => ({ siteId, syncMode, activeArm: current, motionTier: current?.motionTier, context: result.context, regionalEvent: result.regionalEvent, session: result.session, ast: activeAst, environment: activeEnvironment, policy: activePolicy, arms: [...activeArms], recentEvents: [...activity] }), closeControl: () => result.closeControl(), previewArm: (arm) => {
      if (!root || !activeAst || !activeEnvironment) return false;
      const verification = verifyCandidateArm(activeAst, arm, activeEnvironment);
      if (!verification.accepted) {
        recordActivity("preview-failed", arm.id, verification.issues.map((issue) => issue.message).join(" "));
        subscribers.forEach((listener) => listener());
        return false;
      }
      restoreDOMState(root);
      const applied = applyVariantToDOM(root, arm, activeAst, activeEnvironment);
      if (applied.applied) {
        current = arm;
        result.armId = arm.id;
        recordActivity("preview", arm.id);
        subscribers.forEach((listener) => listener());
      } else {
        recordActivity("preview-failed", arm.id, applied.reason);
        subscribers.forEach((listener) => listener());
      }
      return applied.applied;
    }, admitArm: async (arm, adminToken) => {
      if (!activeAst || !activeEnvironment || !verifyCandidateArm(activeAst, arm, activeEnvironment).accepted) return false;
      const basePolicy = activePolicy ?? createInitialPolicyState(activeArms.map((item) => item.id), Date.now());
      const admission = admitVerifiedArms({ arms: activeArms, policy: basePolicy, candidates: [arm], now: Date.now(), contextKey: encodeContextKey(result.context) });
      if (!admission.admittedArmIds.includes(arm.id)) return false;
      const admittedVariant = admission.arms.find((item) => item.id === arm.id);
      if (!admittedVariant) return false;
      activeArms = admission.arms;
      activePolicy = admission.policy;
      bridge.previewArm(admittedVariant);
      recordActivity("arm-admitted", arm.id);
      subscribers.forEach((listener) => listener());
      const remoteOk = await admitRemoteArm({ siteId, arm: admittedVariant, ast: activeAst, environment: activeEnvironment }, { baseUrl, fetch: options.fetch, ...adminToken ? { adminToken } : {} });
      if (!remoteOk) {
        recordActivity(adminToken ? "remote-admit-failed" : "remote-admit-local-only", arm.id, adminToken ? "Shared server rejected remote admission." : "Previewed locally; an Admin Token is required to publish.");
        subscribers.forEach((listener) => listener());
        return !adminToken;
      }
      return true;
    }, resetPolicy: async (adminToken) => {
      const reset = await resetRemotePolicy(siteId, { baseUrl, fetch: options.fetch, ...adminToken ? { adminToken } : {} });
      const resetAst = activeAst;
      if (reset && resetAst) {
        const state = reset;
        if (state.policy) activePolicy = state.policy;
        if (state.arms) activeArms = state.arms.filter((arm) => activeEnvironment && verifyCandidateArm(resetAst, arm, activeEnvironment).accepted);
      }
      recordActivity("policy-reset");
      subscribers.forEach((listener) => listener());
    }, clearStickiness: () => {
      clearStickySelection(stickyId);
      result.session = void 0;
      recordActivity("stickiness-cleared");
      subscribers.forEach((listener) => listener());
    } };
    let adminAuthorized = false;
    Object.assign(bridge, { subscribe: (listener) => {
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    } });
    Object.defineProperties(bridge, { adminAuthorized: { get: () => adminAuthorized }, authorizeAdmin: { value: async (adminToken) => {
      if (!adminToken.trim()) return { ok: false, error: "Admin token is required." };
      const separator = adminPolicyEndpoint.includes("?") ? "&" : "?";
      const remote = await fetchRemotePolicy(siteId, { baseUrl, fetch: options.fetch, endpoint: `${adminPolicyEndpoint}${separator}admin=1`, adminToken });
      if (!remote) return { ok: false, error: "Admin authorization failed." };
      activePolicy = remote.policy;
      activeArms = remote.arms;
      adminAuthorized = true;
      subscribers.forEach((listener) => listener());
      return { ok: true };
    } } });
    result.mountControl = async (container) => {
      if (!controlEnabled) return () => void 0;
      const module = await loadControl();
      if (stopped) return () => void 0;
      const cleanup = module.mount(bridge, container);
      let mounted = true;
      const unmount = () => {
        if (!mounted) return;
        mounted = false;
        controlCleanups.delete(unmount);
        cleanup();
      };
      controlCleanups.add(unmount);
      return unmount;
    };
    const unmountDrawer = () => {
      drawerCleanup?.();
      drawerCleanup = void 0;
    };
    result.openControl = async (mountTarget) => {
      if (!controlEnabled) return;
      const module = await loadControl();
      if (stopped) return;
      unmountDrawer();
      const cleanup = module.mount(bridge, mountTarget);
      let mounted = true;
      const unmount = () => {
        if (!mounted) return;
        mounted = false;
        controlCleanups.delete(unmount);
        cleanup();
        if (drawerCleanup === unmount) drawerCleanup = void 0;
      };
      drawerCleanup = unmount;
      controlCleanups.add(unmount);
      try {
        sessionStorage.setItem(controlOpenKey, "1");
      } catch {
      }
    };
    result.closeControl = () => {
      unmountDrawer();
      try {
        sessionStorage.removeItem(controlOpenKey);
      } catch {
      }
    };
    const start = async () => {
      if (!root || !isSafeHref(policyUrl) || policyUrl.trim() === "#") return;
      const ast = options.ast ?? inferAstFromDOM(root, siteId);
      activeAst = ast;
      const environment = { ...options.environment ?? { prefersReducedMotion: context.reducedMotionPref, performanceTier: context.network === "slow" ? "constrained" : "standard", surgeMode: false }, ...simulation.overrides.reducedMotion !== void 0 ? { prefersReducedMotion: context.reducedMotionPref } : {}, context, localTimeZone: timeZone, ...simulatedNow !== void 0 ? { simulatedNow } : {} };
      activeEnvironment = environment;
      const catalog = BUILTIN_ARM_CATALOG[siteId] ?? Object.values(BUILTIN_ARM_CATALOG)[0].map((arm, index) => ({ ...arm, id: `local-${index + 1}`, sectionOrder: ast.sections.map((section2) => section2.id), collapsedIds: [], copyOverrides: {} }));
      activeArms = catalog.filter((arm) => verifyCandidateArm(ast, arm, environment).accepted);
      activePolicy = createInitialPolicyState(activeArms.map((arm) => arm.id), Date.now());
      const endpointUrl = new URL(policyUrl, location.href);
      endpointUrl.searchParams.set("siteId", siteId);
      endpointUrl.searchParams.set("contextKey", encodeContextKey(context));
      endpointUrl.searchParams.set("holdoutRate", String(options.holdoutRate ?? 0.1));
      if (result.simulated || simulation.active) endpointUrl.searchParams.set("simulated", "1");
      const policyEndpoint = `${endpointUrl.pathname}${endpointUrl.search}`;
      adminPolicyEndpoint = policyEndpoint;
      rewardEndpoint = policyEndpoint.replace(/\/api\/policy(?:\?.*)?$/, "/api/reward");
      const configuredReward = options.rewardUrl ?? script?.dataset.dynoReward;
      if (configuredReward && isSafeHref(configuredReward) && configuredReward.trim() !== "#") {
        const reward = new URL(configuredReward, location.href);
        rewardEndpoint = `${reward.pathname}${reward.search}`;
      }
      const cachedSticky = readStickySelection(stickyId);
      if (!urlSim.simulated && cachedSticky?.arm && isValidMutationArmShape(cachedSticky.arm) && verifyCandidateArm(ast, cachedSticky.arm, environment).accepted) {
        const cachedArm = { ...cachedSticky.arm, motionTier: resolveEffectiveMotionTier(cachedSticky.arm.motionTier, environment) };
        const cachedApply = applyVariantToDOM(root, cachedArm, ast, environment);
        if (cachedApply.applied) {
          current = cachedArm;
          result.applied = true;
          result.armId = current.id;
          result.session = cachedSticky;
          attachTracker(ast);
          subscribers.forEach((listener) => listener());
        }
      }
      const remote = await fetchRemotePolicy(siteId, { baseUrl, fetch: options.fetch, endpoint: policyEndpoint });
      if (stopped) return;
      if (!remote) {
        syncMode = "local-fallback";
      }
      if (remote) {
        syncMode = "remote-policy";
        activePolicy = remote.policy;
        activeArms = remote.arms.filter((arm) => verifyCandidateArm(ast, arm, environment).accepted);
      }
      const eligible = activeArms;
      const sticky = urlSim.simulated ? void 0 : readStickySelection(stickyId);
      const stickyArm = sticky && (syncMode === "local-fallback" || sticky.policyVersion === activePolicy?.version) ? eligible.find((arm) => arm.id === sticky.armId) ?? (sticky.arm && verifyCandidateArm(ast, sticky.arm, environment).accepted ? sticky.arm : void 0) : void 0;
      let clientHoldoutId;
      if (!stickyArm && remote?.selectedArmId && !remote.assignmentMode && eligible.length > 1) {
        const rate = Math.min(0.5, Math.max(0, options.holdoutRate ?? 0.1));
        if (rate > 0 && Math.random() < rate) clientHoldoutId = eligible[0].id;
      }
      const selectedId = stickyArm?.id ?? (remote?.assignmentMode ? eligible.find((arm) => arm.id === remote.selectedArmId)?.id : void 0) ?? clientHoldoutId ?? (remote ? eligible.find((arm) => arm.id === remote.selectedArmId)?.id : void 0) ?? selectVariantForContext(context, eligible, activePolicy, { random: Math.random, now: Date.now, holdoutRate: options.holdoutRate ?? 0.1 }).armId;
      const chosen = eligible.find((arm) => arm.id === selectedId) ?? (stickyArm?.id === selectedId ? stickyArm : void 0);
      if (!chosen) return;
      const sameArm = current?.id === chosen.id;
      current = { ...chosen, motionTier: resolveEffectiveMotionTier(chosen.motionTier, environment) };
      if (!sameArm) {
        if (result.applied) restoreDOMState(root);
        const applied = applyVariantToDOM(root, current, ast, environment);
        if (!applied.applied) return;
      }
      result.applied = true;
      result.armId = current.id;
      subscribers.forEach((listener) => listener());
      const matchingSticky = Boolean(stickyArm && sticky?.armId === current.id);
      const reusableSticky = matchingSticky && Boolean(sticky?.sessionId) && hasFreshSessionToken(sticky?.sessionToken);
      writeStickySelection({ ...reusableSticky && sticky ? sticky : {}, armId: current.id, arm: safeArm(current), policyVersion: activePolicy.version, contextKey: encodeContextKey(context), ...reusableSticky ? { rewardState: sticky?.rewardState, rewarded: sticky?.rewarded, ...sticky?.goalName ? { goalName: sticky.goalName } : {}, ...sticky?.goalValue !== void 0 ? { goalValue: sticky.goalValue } : {} } : {}, ...reusableSticky ? { sessionId: sticky?.sessionId, sessionToken: sticky?.sessionToken } : remote ? { sessionId: remote.sessionId, sessionToken: remote.sessionToken } : {} }, stickyId);
      result.session = readStickySelection(stickyId);
      attachTracker(ast);
    };
    result.stop = () => {
      if (stopped) return;
      stopped = true;
      tracker?.stop();
      for (const cleanup of [...controlCleanups]) cleanup();
      drawerCleanup = void 0;
      loaderCleanup?.();
      loaderElement?.remove();
      subscribers.clear();
      if (root) restoreDOMState(root);
    };
    void start();
    const globalName = script?.dataset.dynoGlobal || "DynoDan";
    globalThis[globalName] = result;
    let controlWasOpen = false;
    try {
      controlWasOpen = sessionStorage.getItem(controlOpenKey) === "1";
    } catch {
    }
    if (controlEnabled && typeof globalThis.location !== "undefined" && (new URLSearchParams(globalThis.location.search).get("dyno_control") === "1" || controlWasOpen)) void result.openControl().catch(() => void 0);
    return result;
  }
  if (typeof document !== "undefined" && document.currentScript?.hasAttribute("data-dyno-policy")) bootDynoFromScript();

  // src/sdk/persistence.ts
  var KEY_PREFIX = "dyno-dan-site:";
  function storage2() {
    try {
      return globalThis.localStorage;
    } catch {
      return void 0;
    }
  }
  var isRecord = (value) => Boolean(value && typeof value === "object" && !Array.isArray(value));
  var onlyKeys = (value, keys) => Object.keys(value).every((key) => keys.includes(key));
  var validArm = (value) => isValidMutationArmShape(value);
  function validPosterior(value, key) {
    return isRecord(value) && onlyKeys(value, ["armId", "alpha", "beta", "updatedAt"]) && value.armId === key && typeof value.alpha === "number" && Number.isFinite(value.alpha) && value.alpha > 0 && typeof value.beta === "number" && Number.isFinite(value.beta) && value.beta > 0 && typeof value.updatedAt === "number" && Number.isFinite(value.updatedAt);
  }
  function validPolicy(value) {
    if (!isRecord(value) || !onlyKeys(value, ["version", "globalPriors", "contextPosteriors", "decayFactor"]) || typeof value.version !== "number" || !Number.isInteger(value.version) || value.version < 1 || typeof value.decayFactor !== "number" || !Number.isFinite(value.decayFactor) || value.decayFactor < 0 || value.decayFactor > 1 || !isRecord(value.globalPriors) || !isRecord(value.contextPosteriors)) return false;
    if (Object.keys(value.globalPriors).some((key) => ["__proto__", "constructor", "prototype"].includes(key)) || !Object.entries(value.globalPriors).every(([id, p]) => validPosterior(p, id))) return false;
    const contextKeyPattern = /^(RU|IN|US|DE|JP)\|(desktop|mobile)\|(day|night)\|(new|returning)\|(fast|slow)\|(motion|reduced)$/;
    return Object.entries(value.contextPosteriors).every(([key, row]) => contextKeyPattern.test(key) && isRecord(row) && Object.entries(row).every(([id, p]) => validPosterior(p, id)));
  }
  function validState(value, siteId) {
    return isRecord(value) && onlyKeys(value, ["version", "siteId", "arms", "policy", "evolvedCount", "updatedAt"]) && value.version === 1 && typeof value.siteId === "string" && (!siteId || value.siteId === siteId) && Array.isArray(value.arms) && value.arms.every(validArm) && validPolicy(value.policy) && typeof value.evolvedCount === "number" && Number.isInteger(value.evolvedCount) && value.evolvedCount >= 0 && typeof value.updatedAt === "number" && Number.isFinite(value.updatedAt);
  }
  function loadPersistedSiteState(siteId) {
    try {
      const raw = storage2()?.getItem(KEY_PREFIX + encodeURIComponent(siteId));
      if (!raw) return void 0;
      const parsed = JSON.parse(raw);
      return validState(parsed, siteId) ? parsed : void 0;
    } catch {
      return void 0;
    }
  }
  function savePersistedSiteState(state) {
    try {
      if (!validState(state)) return false;
      const target = storage2();
      if (!target) return false;
      const safe = { version: 1, siteId: state.siteId, arms: state.arms, policy: state.policy, evolvedCount: state.evolvedCount, updatedAt: state.updatedAt };
      target.setItem(KEY_PREFIX + encodeURIComponent(state.siteId), JSON.stringify(safe));
      return true;
    } catch {
      return false;
    }
  }
  function clearPersistedSiteState(siteId) {
    try {
      storage2()?.removeItem(KEY_PREFIX + encodeURIComponent(siteId));
    } catch {
    }
  }

  // src/sdk/index.ts
  function createDynoSDK(options) {
    let tracker;
    let activeArm;
    let lastApplyResult;
    let eventCount = 0;
    const recentEvents = [];
    const listeners = /* @__PURE__ */ new Set();
    const debug = Boolean(options.debug || typeof globalThis.location !== "undefined" && new URLSearchParams(globalThis.location.search).get("dyno_debug") === "1");
    const emit = (event) => {
      eventCount += 1;
      recentEvents.push(event);
      if (recentEvents.length > 50) recentEvents.shift();
      listeners.forEach((listener) => listener(event));
      options.onEvent?.(event);
      if (debug) console.debug("[dyno-sdk]", event);
    };
    return { applyVariant(arm) {
      const result = applyVariantToDOM(options.root, arm, options.ast, options.environment);
      activeArm = result.applied ? arm : activeArm;
      lastApplyResult = result;
      emit({ type: result.applied ? "variant-applied" : "variant-rejected", timestamp: Date.now(), armId: arm.id, ...result.applied ? { motionTier: resolveEffectiveMotionTier(arm.motionTier, options.environment) } : {}, ...result.reason ? { reason: result.reason } : {} });
      return result;
    }, startTracking() {
      if (!tracker) {
        tracker = createEngagementTracker(options.root, { primaryCtaId: options.ast.primaryCtaId });
        tracker.subscribe((engagement) => emit({ type: "engagement", timestamp: engagement.timestamp, engagement }));
      }
      tracker.start();
    }, stop() {
      tracker?.stop();
      restoreDOMState(options.root);
      emit({ type: "sdk-restored", timestamp: Date.now(), ...activeArm ? { armId: activeArm.id } : {} });
      activeArm = void 0;
    }, getDiagnostics() {
      return { ...activeArm ? { activeArmId: activeArm.id, effectiveMotionTier: resolveEffectiveMotionTier(activeArm.motionTier, options.environment), layoutMode: activeArm.layoutMode, ctaPlacement: activeArm.ctaPlacement } : {}, ...lastApplyResult ? { lastApplyResult } : {}, eventCount, recentEvents: [...recentEvents], stickySelection: readStickySelection(options.ast.siteId) ?? null };
    }, subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    } };
  }
  return __toCommonJS(index_exports);
})();
