"use strict";
var DynoDanControl = (() => {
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

  // src/sdk/controlEntry.ts
  var controlEntry_exports = {};
  __export(controlEntry_exports, {
    mount: () => mountOnSiteControlPanel,
    mountOnSiteControlPanel: () => mountOnSiteControlPanel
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
        const sectionId = key.slice(0, key.lastIndexOf("."));
        const section2 = ast.sections.find((item) => item.id === sectionId);
        if (!section2 || section2.locked || section2.kind === "locked-scene" || section2.required || section2.id === ast.primaryCtaId || env.allowCopyOverrides !== true && !approved(key)) issues.push({ code: "invalid-mutation-reference", message: "Copy override is not permitted for this section.", sectionId, armId: arm.id });
      }
    }
    return { accepted: issues.length === 0, issues, effectiveMotionTier };
  }

  // src/engine/bandit.ts
  var bandit_exports = {};
  __export(bandit_exports, {
    SIMULATED_REWARD_WEIGHT: () => SIMULATED_REWARD_WEIGHT,
    createInitialPolicyState: () => createInitialPolicyState,
    decayPosterior: () => decayPosterior,
    encodeContextKey: () => encodeContextKey,
    recordReward: () => recordReward,
    sampleBeta: () => sampleBeta,
    selectVariantForContext: () => selectVariantForContext
  });
  var SIMULATED_REWARD_WEIGHT = 0.25;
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
  function recordReward(event, state, dependencies) {
    if (!Number.isFinite(event.reward) || event.reward < 0 || event.reward > 1) throw new RangeError("Reward must be between 0 and 1.");
    const weight = event.weight === void 0 ? 1 : event.weight;
    if (!Number.isFinite(weight) || weight <= 0 || weight > 1) throw new RangeError("Reward weight must be in (0, 1].");
    const timestamp = event.timestamp ?? dependencies.now();
    const key = encodeContextKey(event.context);
    const context = { ...state.contextPosteriors[key] ?? {} };
    const update = (previous) => {
      const base = decayPosterior(previous ?? { armId: event.armId, alpha: 1, beta: 1, updatedAt: timestamp }, timestamp, state.decayFactor);
      const factor = Math.pow(state.decayFactor, Math.max(0, timestamp - (previous?.updatedAt ?? timestamp)) / DECAY_UNIT_MS);
      const reverseTentativeMiss = Boolean(event.upgradeFromBounce && event.reward === 1);
      return { armId: event.armId, alpha: Math.max(1e-6, base.alpha + event.reward * weight), beta: Math.max(1e-6, (reverseTentativeMiss ? Math.max(1, base.beta - factor * weight) : base.beta) + (1 - event.reward) * weight), updatedAt: timestamp };
    };
    context[event.armId] = update(context[event.armId]);
    return { ...state, globalPriors: { ...state.globalPriors, [event.armId]: update(state.globalPriors[event.armId]) }, contextPosteriors: { ...state.contextPosteriors, [key]: context } };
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
  function seeded(seed) {
    let state = seed >>> 0;
    return () => {
      state = state * 1664525 + 1013904223 >>> 0;
      return state / 4294967296;
    };
  }
  var segments = [
    { region: "US", device: "desktop", timeBucket: "day", visitorType: "new", network: "fast", reducedMotionPref: false },
    { region: "IN", device: "mobile", timeBucket: "day", visitorType: "new", network: "slow", reducedMotionPref: false },
    { region: "DE", device: "desktop", timeBucket: "day", visitorType: "returning", network: "fast", reducedMotionPref: false },
    { region: "JP", device: "mobile", timeBucket: "night", visitorType: "returning", network: "fast", reducedMotionPref: true }
  ];
  function syntheticContextAffinity(arm, context) {
    let p = 0.12;
    if (context.device === "mobile" && (arm.layoutMode === "compact-stack" || arm.ctaPlacement === "sticky-bottom")) p += 0.16;
    if (context.network === "slow" && arm.layoutMode === "two-col-fast") p += 0.17;
    if (context.visitorType === "returning" && arm.ctaPlacement === "full-width-fast") p += 0.16;
    if (!context.reducedMotionPref && arm.layoutMode === "parallax-showcase") p += 0.19;
    if (context.region === "DE" && arm.id.includes("proof")) p += 0.09;
    if (context.reducedMotionPref && arm.motionTier === "full-parallax") p -= 0.15;
    return Math.max(0.03, Math.min(0.8, p));
  }
  function simulateVisitorCohort(ast, arms, policyState, count, options = {}) {
    const sampleCount = Math.max(1, Math.min(500, Math.floor(count)));
    const random = options.random ?? seeded(options.seed ?? 42);
    const now = options.now ?? (() => 0);
    const selections = {};
    const rewards = {};
    const events = [];
    let state = policyState;
    let conversions = 0;
    const candidates = arms.filter((a) => verifyCandidateArm(ast, a, { context: segments[0], prefersReducedMotion: false, performanceTier: "standard", surgeMode: false }).accepted);
    for (let i = 0; i < sampleCount; i++) {
      const context = options.contexts?.[i % options.contexts.length] ?? segments[i % segments.length];
      const { selectVariantForContext: selectVariantForContext2, recordReward: recordReward2 } = bandit_exports;
      const eligible = candidates.filter((a) => verifyCandidateArm(ast, a, { context, prefersReducedMotion: context.reducedMotionPref, performanceTier: context.network === "slow" ? "constrained" : "standard", surgeMode: false }).accepted);
      const selected = selectVariantForContext2(context, eligible, state, { random, now });
      if (!selected.armId) continue;
      const arm = eligible.find((a) => a.id === selected.armId);
      const reward = random() < syntheticContextAffinity(arm, context) ? 1 : 0;
      conversions += reward;
      selections[arm.id] = (selections[arm.id] ?? 0) + 1;
      rewards[arm.id] = (rewards[arm.id] ?? 0) + reward;
      events.push({ context, armId: arm.id, reward });
      state = recordReward2({ context, armId: arm.id, reward, timestamp: now() + i }, state, { random, now: () => now() + i });
    }
    return { selections, rewards, conversionRate: events.length ? conversions / events.length : 0, policyState: state, events };
  }

  // src/engine/evolution.ts
  var palettes = [
    { background: "#ffffff", foreground: "#172033", accent: "#2563eb", ctaBackground: "#173b82", ctaForeground: "#ffffff" },
    { background: "#f5f7f2", foreground: "#1c2b24", accent: "#087f5b", ctaBackground: "#14532d", ctaForeground: "#ffffff" },
    { background: "#101827", foreground: "#f8fafc", accent: "#7dd3fc", ctaBackground: "#f8fafc", ctaForeground: "#101827" },
    { background: "#fff7ed", foreground: "#431407", accent: "#c2410c", ctaBackground: "#7c2d12", ctaForeground: "#ffffff" }
  ];
  var layouts = ["split-hero", "compact-stack", "two-col-fast", "parallax-showcase"];
  var ctas = ["hero", "sticky-bottom", "full-width-fast"];
  var densities = ["compact", "comfortable", "spacious"];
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
  var choose = (items, random) => items.length ? items[Math.min(items.length - 1, Math.floor(Math.max(0, Math.min(0.999999999, random())) * items.length))] : void 0;
  var posteriorMean = (arm, policy, contextKey) => {
    const p = policy.contextPosteriors[contextKey]?.[arm.id] ?? policy.globalPriors[arm.id];
    return p ? p.alpha / (p.alpha + p.beta) : 0.5;
  };
  function structuralKey(arm) {
    return JSON.stringify({ layoutMode: arm.layoutMode, sectionOrder: arm.sectionOrder, collapsedIds: [...arm.collapsedIds].sort(), ctaPlacement: arm.ctaPlacement, themePalette: arm.themePalette, density: arm.density, motionTier: arm.motionTier, copyOverrides: arm.copyOverrides ?? {} });
  }
  function computeBaselineLiftReport(arms, policy, options = {}) {
    const baselineArmId = options.baselineArmId ?? arms[0]?.id;
    const now = options.now ?? Date.now();
    const stats = (id) => {
      const posterior = decayPosterior(options.contextKey ? policy.contextPosteriors[options.contextKey]?.[id] ?? policy.globalPriors[id] : policy.globalPriors[id], now, policy.decayFactor);
      const pulls = Math.max(0, (posterior?.alpha ?? 1) + (posterior?.beta ?? 1) - 2);
      const conversions = Math.max(0, (posterior?.alpha ?? 1) - 1);
      return { pulls, conversions, rate: pulls > 0 ? conversions / pulls : 0.5 };
    };
    const base = baselineArmId ? stats(baselineArmId) : { pulls: 0, conversions: 0, rate: 0.5 };
    const contenders = arms.filter((arm) => arm.id !== baselineArmId).map((arm) => ({ id: arm.id, ...stats(arm.id) })).sort((a, b) => b.rate - a.rate || b.pulls - a.pulls || a.id.localeCompare(b.id));
    const best = contenders[0];
    if (!best) return { ...baselineArmId ? { baselineArmId } : {}, baselinePulls: base.pulls, bestPulls: 0, baselineRate: base.rate, bestRate: base.rate, absoluteLiftPp: 0, relativeLiftPct: 0, zScore: 0, pValue: 1, confident95: false, summary: "Add a treatment arm to compare it with the baseline." };
    const absoluteLiftPp = (best.rate - base.rate) * 100;
    const relativeLiftPct = base.rate > 0 ? (best.rate - base.rate) / base.rate * 100 : best.rate > 0 ? Infinity : 0;
    const pooled = base.pulls + best.pulls > 0 ? (base.conversions + best.conversions) / (base.pulls + best.pulls) : 0;
    const standardError = Math.sqrt(pooled * (1 - pooled) * (1 / Math.max(1, base.pulls) + 1 / Math.max(1, best.pulls)));
    const zScore = standardError > 0 ? (best.rate - base.rate) / standardError : 0;
    const pValue = Math.min(1, 2 * (1 - normalCdf(Math.abs(zScore))));
    const confident95 = pValue < 0.05 && base.pulls >= 10 && best.pulls >= 10;
    const direction = absoluteLiftPp >= 0 ? "ahead of" : "behind";
    const summary = confident95 ? `${best.id} is significantly ${direction} ${baselineArmId} by ${Math.abs(absoluteLiftPp).toFixed(1)} percentage points (two-proportion p=${pValue.toFixed(3)}).` : `${best.id} is ${direction} ${baselineArmId} by ${Math.abs(absoluteLiftPp).toFixed(1)} percentage points; more data is needed for a confident 95% result.`;
    return { ...baselineArmId ? { baselineArmId } : {}, bestArmId: best.id, baselinePulls: base.pulls, bestPulls: best.pulls, baselineRate: base.rate, bestRate: best.rate, absoluteLiftPp, relativeLiftPct, zScore, pValue, confident95, summary };
  }
  function normalCdf(value) {
    const x = Math.abs(value) / Math.sqrt(2);
    const t = 1 / (1 + 0.3275911 * x);
    const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + Math.sign(value) * erf);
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
  function assessContextPower(posteriors, options = {}) {
    const minPulls = Math.max(1, options.minPulls ?? MIN_PULLS_BEFORE_PRUNE);
    const now = options.now ?? Date.now();
    const decayFactor = options.decayFactor ?? 1;
    const ranked = Object.values(posteriors).map((posterior) => {
      const p = decayPosterior(posterior, now, decayFactor);
      return { id: posterior.armId, pulls: Math.max(0, p.alpha + p.beta - 2), rate: p.alpha / (p.alpha + p.beta), ...credibleBounds(p) };
    }).sort((a, b) => b.rate - a.rate || b.pulls - a.pulls || a.id.localeCompare(b.id));
    const totalPulls = ranked.reduce((sum, item) => sum + item.pulls, 0);
    const contenders = ranked.filter((item) => item.pulls >= minPulls);
    const leader = contenders[0];
    const runnerUp = contenders[1];
    if (leader && runnerUp) {
      const significant = leader.lower95 > runnerUp.upper95;
      return { status: significant ? "significant-winner" : "exploring", pullsRemaining: 0, totalPulls, bestArmId: leader.id, runnerUpArmId: runnerUp.id, summary: significant ? `${leader.id} leads with statistically separated 95% credible intervals.` : `Top contenders ${leader.id} and ${runnerUp.id} still have overlapping 95% credible intervals.` };
    }
    const pullsRemaining = ranked.length < 2 ? Math.ceil(Math.max(0, minPulls - (ranked[0]?.pulls ?? 0))) : Math.ceil(ranked.slice(0, 2).reduce((sum, item) => sum + Math.max(0, minPulls - item.pulls), 0));
    return { status: "insufficient-data", pullsRemaining, totalPulls, ...ranked[0] ? { bestArmId: ranked[0].id } : {}, ...ranked[1] ? { runnerUpArmId: ranked[1].id } : {}, summary: `Collect about ${pullsRemaining} more visits for the top arms to reach ${minPulls} pulls each.` };
  }
  function buildTelemetryDigest(policy, arms, options = {}) {
    const now = options.now ?? Date.now();
    const stats = (posterior) => {
      const p = decayPosterior(posterior, now, policy.decayFactor);
      const pulls = p ? Math.max(0, p.alpha + p.beta - 2) : 0;
      return { pulls, rate: pulls ? (p.alpha - 1) / pulls : 0.5 };
    };
    const armStats = arms.map((arm) => ({ arm, ...stats(policy.globalPriors[arm.id]) }));
    const topArms = [...armStats].sort((a, b) => b.rate - a.rate || b.pulls - a.pulls).slice(0, 3).map(({ arm, pulls, rate }) => ({ armId: arm.id, pulls, winRate: rate }));
    const laggingContexts = Object.entries(policy.contextPosteriors).map(([contextKey, row]) => {
      const values = arms.map((arm) => stats(row[arm.id])).filter((item) => item.pulls > 0);
      return { contextKey, pulls: values.reduce((sum, item) => sum + item.pulls, 0), bestRate: values.length ? Math.max(...values.map((item) => item.rate)) : 0.5 };
    }).filter((item) => item.pulls >= 2).sort((a, b) => a.bestRate - b.bestRate || b.pulls - a.pulls).slice(0, 3);
    const genes = ["layoutMode", "ctaPlacement", "density", "motionTier"];
    const winningTraits = {};
    for (const gene of genes) {
      const totals = /* @__PURE__ */ new Map();
      for (const { arm, pulls, rate } of armStats) {
        if (!pulls) continue;
        const value = arm[gene];
        const item = totals.get(value) ?? { wins: 0, pulls: 0 };
        item.wins += pulls * rate;
        item.pulls += pulls;
        totals.set(value, item);
      }
      const winner = [...totals.entries()].sort((a, b) => b[1].wins / b[1].pulls - a[1].wins / a[1].pulls)[0];
      if (winner) winningTraits[gene] = winner[0];
    }
    const avoid = new Set(options.avoidArmIds ?? []);
    const avoidPatterns = armStats.filter((item) => item.pulls >= 5 && item.rate < 0.25 || avoid.has(item.arm.id)).map(({ arm, pulls, rate }) => ({ armId: arm.id, pulls, winRate: rate, traits: Object.fromEntries(genes.map((gene) => [gene, arm[gene]])) }));
    return { laggingContexts, topArms, winningTraits, avoidPatterns };
  }
  function evolveVariantGeneration(input) {
    const random = input.random ?? Math.random;
    const now = input.now ?? Date.now;
    const contextKey = encodeContextKey(input.environment.context);
    const ranked = input.arms.map((arm, index) => ({ arm, index })).filter(({ arm }) => verifyCandidateArm(input.ast, arm, input.environment).accepted).map(({ arm, index }) => ({ arm, index, score: posteriorMean(arm, input.policy, contextKey) })).sort((a, b) => b.score - a.score || a.index - b.index);
    const bestScore = ranked[0]?.score ?? 0.5;
    const tied = ranked.filter((entry) => entry.score === bestScore);
    const parent = choose(tied.map((entry) => entry.arm), random) ?? input.arms[0];
    const safeParent = parent ?? { id: `${input.ast.siteId}-baseline`, layoutMode: "split-hero", sectionOrder: input.ast.sections.map((s) => s.id), collapsedIds: [], ctaPlacement: "hero", themePalette: palettes[0], density: "comfortable", motionTier: "static-lite" };
    const child = { ...safeParent, sectionOrder: [...safeParent.sectionOrder], collapsedIds: [...safeParent.collapsedIds], themePalette: { ...safeParent.themePalette } };
    const genes = [];
    const candidates = ["sectionOrder", "layoutMode", "collapsedIds", "ctaPlacement", "density", "themePalette"];
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.max(0, Math.min(0.999999999, random())) * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const desired = 2 + Math.floor(Math.max(0, Math.min(0.999999999, random())) * 2);
    const unlockedMovables = input.ast.sections.filter((s) => !s.locked && s.kind !== "locked-scene" && s.id !== input.ast.primaryCtaId && s.kind !== "cta").map((s) => s.id);
    for (const gene of candidates) {
      if (genes.length >= desired) break;
      if (gene === "sectionOrder") {
        const positions = child.sectionOrder.map((id2, index) => ({ id: id2, index })).filter((item) => unlockedMovables.includes(item.id));
        if (positions.length >= 2) {
          const pair = choose(positions, random);
          const other = choose(positions.filter((p) => p.index !== pair.index), random);
          [child.sectionOrder[pair.index], child.sectionOrder[other.index]] = [child.sectionOrder[other.index], child.sectionOrder[pair.index]];
          genes.push(gene);
        }
      } else if (gene === "layoutMode") {
        const constrained = input.environment.performanceTier === "constrained" || input.environment.context.network === "slow" || input.environment.surgeMode;
        child.layoutMode = choose(layouts.filter((value) => value !== child.layoutMode && (!constrained || value !== "parallax-showcase")), random) ?? child.layoutMode;
        genes.push(gene);
      } else if (gene === "collapsedIds") {
        const eligible = input.ast.sections.filter((s) => !s.locked && s.kind !== "locked-scene" && !s.required && s.id !== input.ast.primaryCtaId && s.kind !== "cta");
        const section2 = choose(eligible, random);
        if (section2) {
          child.collapsedIds = child.collapsedIds.includes(section2.id) ? child.collapsedIds.filter((id2) => id2 !== section2.id) : [...child.collapsedIds, section2.id];
          genes.push(gene);
        }
      } else if (gene === "ctaPlacement") {
        child.ctaPlacement = choose(ctas.filter((value) => value !== child.ctaPlacement), random);
        genes.push(gene);
      } else if (gene === "density") {
        child.density = choose(densities.filter((value) => value !== child.density), random);
        genes.push(gene);
      } else {
        child.themePalette = { ...choose(palettes.filter((value) => JSON.stringify(value) !== JSON.stringify(child.themePalette)), random) ?? palettes[0] };
        genes.push(gene);
      }
    }
    child.motionTier = resolveEffectiveMotionTier(child.motionTier, input.environment);
    const stamp = Math.max(0, Math.floor(now()));
    const id = `${safeParent.id}-evolved-${stamp}-${Math.floor(random() * 1e6).toString(36)}`;
    const proposed = { ...child, id };
    const verification = verifyCandidateArm(input.ast, proposed, input.environment);
    const duplicate = input.arms.some((arm) => structuralKey(arm) === structuralKey(proposed));
    const admitted = verification.accepted && !duplicate && genes.length >= 2;
    const prunedArmIds = selectDominatedPruneIds(input.arms, input.policy, { maxPoolSize: input.maxPoolSize ?? 8, now: now(), contextKey });
    return { childArm: proposed, parentArmId: safeParent.id, mutatedGenes: genes, verification, admitted, prunedArmIds };
  }

  // src/engine/globalEventsCatalog.json
  var globalEventsCatalog_default = [
    {
      id: "au-australia-day",
      name: "Australia Day",
      region: "AU",
      countryCode: "AU",
      startDate: "01-26",
      endDate: "01-26",
      category: "civic",
      motif: "sun",
      callout: "Celebrate Australia Day",
      themeKey: "editorial",
      priority: 75,
      tags: [
        "national day"
      ]
    },
    {
      id: "br-carnival",
      name: "Brazil Carnival Season",
      region: "BR",
      countryCode: "BR",
      startDate: "02-01",
      endDate: "03-15",
      category: "cultural",
      motif: "lantern",
      callout: "Join the Carnival celebration",
      themeKey: "indiaFestive",
      priority: 85,
      tags: [
        "carnival"
      ]
    },
    {
      id: "ca-canada-day",
      name: "Canada Day",
      region: "CA",
      countryCode: "CA",
      startDate: "07-01",
      endDate: "07-01",
      category: "civic",
      motif: "sun",
      callout: "Celebrate Canada Day",
      themeKey: "editorial",
      priority: 75,
      tags: [
        "national day"
      ]
    },
    {
      id: "de-christmas-markets",
      name: "German Christmas Markets",
      region: "DE",
      countryCode: "DE",
      startDate: "11-25",
      endDate: "12-24",
      category: "cultural",
      motif: "frost",
      callout: "Discover the Christmas market season",
      themeKey: "holiday",
      priority: 80,
      tags: [
        "winter market"
      ]
    },
    {
      id: "de-oktoberfest",
      name: "Oktoberfest",
      region: "DE",
      countryCode: "DE",
      startDate: "09-16",
      endDate: "10-03",
      category: "cultural",
      motif: "market",
      callout: "Celebrate Oktoberfest",
      themeKey: "harvest",
      priority: 85,
      tags: [
        "munich"
      ]
    },
    {
      id: "fr-bastille-day",
      name: "Bastille Day",
      region: "FR",
      countryCode: "FR",
      startDate: "07-14",
      endDate: "07-14",
      category: "civic",
      motif: "sun",
      callout: "Celebrate Bastille Day",
      themeKey: "editorial",
      priority: 75,
      tags: [
        "fete nationale"
      ]
    },
    {
      id: "gb-boxing-day",
      name: "Boxing Day",
      region: "GB",
      countryCode: "GB",
      startDate: "12-26",
      endDate: "12-26",
      category: "civic",
      motif: "frost",
      callout: "Explore Boxing Day offers",
      themeKey: "holiday",
      priority: 70,
      tags: [
        "holiday"
      ]
    },
    {
      id: "global-holiday-shopping",
      name: "Holiday Shopping",
      region: "GLOBAL",
      countryCode: "GLOBAL",
      startDate: "11-20",
      endDate: "12-31",
      category: "retail",
      motif: "market",
      callout: "Explore seasonal offers",
      themeKey: "holiday",
      priority: 30,
      tags: [
        "retail",
        "shopping"
      ]
    },
    {
      id: "global-new-year",
      name: "New Year",
      region: "GLOBAL",
      countryCode: "GLOBAL",
      startDate: "12-31",
      endDate: "01-02",
      category: "cultural",
      motif: "sun",
      callout: "Welcome a fresh year",
      themeKey: "holiday",
      priority: 50,
      tags: [
        "new year"
      ]
    },
    {
      id: "global-spring",
      name: "Spring Season",
      region: "GLOBAL",
      countryCode: "GLOBAL",
      startDate: "03-01",
      endDate: "05-31",
      category: "seasonal",
      motif: "sakura",
      callout: "Welcome the spring season",
      themeKey: "sakura",
      priority: 20,
      tags: [
        "spring"
      ]
    },
    {
      id: "global-summer",
      name: "Summer Season",
      region: "GLOBAL",
      countryCode: "GLOBAL",
      startDate: "06-01",
      endDate: "08-31",
      category: "seasonal",
      motif: "sun",
      callout: "Make the most of summer",
      themeKey: "editorial",
      priority: 20,
      tags: [
        "summer"
      ]
    },
    {
      id: "global-winter",
      name: "Winter Season",
      region: "GLOBAL",
      countryCode: "GLOBAL",
      startDate: "12-01",
      endDate: "02-28",
      category: "seasonal",
      motif: "frost",
      callout: "Discover the winter season",
      themeKey: "arctic",
      priority: 20,
      tags: [
        "winter"
      ]
    },
    {
      id: "holiday-au-2026-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-01-26-australia-day",
      name: "Australia Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-01-26",
      endDate: "2026-01-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Australia Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Australia Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-03-02-labour-day",
      name: "Labour Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-03-02",
      endDate: "2026-03-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-03-09-adelaide-cup-day",
      name: "Adelaide Cup Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-03-09",
      endDate: "2026-03-09",
      category: "civic",
      motif: "sun",
      callout: "Observe Adelaide Cup Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Adelaide Cup Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-03-09-canberra-day",
      name: "Canberra Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-03-09",
      endDate: "2026-03-09",
      category: "civic",
      motif: "sun",
      callout: "Observe Canberra Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Canberra Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-03-09-eight-hours-day",
      name: "Eight Hours Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-03-09",
      endDate: "2026-03-09",
      category: "civic",
      motif: "sun",
      callout: "Observe Eight Hours Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Eight Hours Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-03-09-labour-day",
      name: "Labour Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-03-09",
      endDate: "2026-03-09",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-04-03-good-friday",
      name: "Good Friday",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-04-03",
      endDate: "2026-04-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-04-04-holy-saturday",
      name: "Easter Eve",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-04-04",
      endDate: "2026-04-04",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Eve",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Holy Saturday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-04-05-easter-sunday",
      name: "Easter Sunday",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-04-05",
      endDate: "2026-04-05",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Sunday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Sunday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-04-06-easter-monday",
      name: "Easter Monday",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-04-06",
      endDate: "2026-04-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Monday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-04-25-anzac-day",
      name: "Anzac Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-04-25",
      endDate: "2026-04-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Anzac Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Anzac Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-04-27-anzac-day",
      name: "Anzac Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-04-27",
      endDate: "2026-04-27",
      category: "civic",
      motif: "sun",
      callout: "Observe Anzac Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Anzac Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-05-04-labour-day",
      name: "Labour Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-05-04",
      endDate: "2026-05-04",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-05-04-may-day",
      name: "May Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-05-04",
      endDate: "2026-05-04",
      category: "civic",
      motif: "sun",
      callout: "Observe May Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "May Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-06-01-reconciliation-day",
      name: "Reconciliation Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-06-01",
      endDate: "2026-06-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Reconciliation Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Reconciliation Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-06-01-western-australia-day",
      name: "Western Australia Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-06-01",
      endDate: "2026-06-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Western Australia Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Western Australia Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-06-08-king-s-birthday",
      name: "King's Birthday",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-06-08",
      endDate: "2026-06-08",
      category: "civic",
      motif: "sun",
      callout: "Observe King's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "King's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-08-03-picnic-day",
      name: "Picnic Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-08-03",
      endDate: "2026-08-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Picnic Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Picnic Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-09-25-friday-before-afl-grand-final",
      name: "Friday before AFL Grand Final",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-09-25",
      endDate: "2026-09-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Friday before AFL Grand Final",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Friday before AFL Grand Final",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-09-28-king-s-birthday",
      name: "King's Birthday",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-09-28",
      endDate: "2026-09-28",
      category: "civic",
      motif: "sun",
      callout: "Observe King's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "King's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-10-05-king-s-birthday",
      name: "King's Birthday",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-10-05",
      endDate: "2026-10-05",
      category: "civic",
      motif: "sun",
      callout: "Observe King's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "King's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-10-05-labour-day",
      name: "Labour Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-10-05",
      endDate: "2026-10-05",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-11-03-melbourne-cup",
      name: "Melbourne Cup",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-11-03",
      endDate: "2026-11-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Melbourne Cup",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Melbourne Cup",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-12-25-christmas-day",
      name: "Christmas Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2026-12-28-st-stephen-s-day",
      name: "Boxing Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2026-12-28",
      endDate: "2026-12-28",
      category: "civic",
      motif: "sun",
      callout: "Observe Boxing Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "St. Stephen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-01-26-australia-day",
      name: "Australia Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-01-26",
      endDate: "2027-01-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Australia Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Australia Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-03-01-labour-day",
      name: "Labour Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-03-01",
      endDate: "2027-03-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-03-08-adelaide-cup-day",
      name: "Adelaide Cup Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-03-08",
      endDate: "2027-03-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Adelaide Cup Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Adelaide Cup Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-03-08-canberra-day",
      name: "Canberra Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-03-08",
      endDate: "2027-03-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Canberra Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Canberra Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-03-08-eight-hours-day",
      name: "Eight Hours Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-03-08",
      endDate: "2027-03-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Eight Hours Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Eight Hours Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-03-08-labour-day",
      name: "Labour Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-03-08",
      endDate: "2027-03-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-03-26-good-friday",
      name: "Good Friday",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-03-26",
      endDate: "2027-03-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-03-27-holy-saturday",
      name: "Easter Eve",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-03-27",
      endDate: "2027-03-27",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Eve",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Holy Saturday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-03-28-easter-sunday",
      name: "Easter Sunday",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-03-28",
      endDate: "2027-03-28",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Sunday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Sunday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-03-29-easter-monday",
      name: "Easter Monday",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-03-29",
      endDate: "2027-03-29",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Monday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-04-25-anzac-day",
      name: "Anzac Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-04-25",
      endDate: "2027-04-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Anzac Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Anzac Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-04-26-anzac-day",
      name: "Anzac Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-04-26",
      endDate: "2027-04-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Anzac Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Anzac Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-05-03-labour-day",
      name: "Labour Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-05-03",
      endDate: "2027-05-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-05-03-may-day",
      name: "May Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-05-03",
      endDate: "2027-05-03",
      category: "civic",
      motif: "sun",
      callout: "Observe May Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "May Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-05-31-reconciliation-day",
      name: "Reconciliation Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-05-31",
      endDate: "2027-05-31",
      category: "civic",
      motif: "sun",
      callout: "Observe Reconciliation Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Reconciliation Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-06-07-western-australia-day",
      name: "Western Australia Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-06-07",
      endDate: "2027-06-07",
      category: "civic",
      motif: "sun",
      callout: "Observe Western Australia Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Western Australia Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-06-14-king-s-birthday",
      name: "King's Birthday",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-06-14",
      endDate: "2027-06-14",
      category: "civic",
      motif: "sun",
      callout: "Observe King's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "King's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-08-02-picnic-day",
      name: "Picnic Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-08-02",
      endDate: "2027-08-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Picnic Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Picnic Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-09-24-friday-before-afl-grand-final-tentative-date",
      name: "Friday before AFL Grand Final (Tentative Date)",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-09-24",
      endDate: "2027-09-24",
      category: "civic",
      motif: "sun",
      callout: "Observe Friday before AFL Grand Final (Tentative Date)",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Friday before AFL Grand Final (Tentative Date)",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-09-27-king-s-birthday",
      name: "King's Birthday",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-09-27",
      endDate: "2027-09-27",
      category: "civic",
      motif: "sun",
      callout: "Observe King's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "King's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-10-04-king-s-birthday",
      name: "King's Birthday",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-10-04",
      endDate: "2027-10-04",
      category: "civic",
      motif: "sun",
      callout: "Observe King's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "King's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-10-04-labour-day",
      name: "Labour Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-10-04",
      endDate: "2027-10-04",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-11-02-melbourne-cup",
      name: "Melbourne Cup",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-11-02",
      endDate: "2027-11-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Melbourne Cup",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Melbourne Cup",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-12-27-christmas-day",
      name: "Christmas Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-12-27",
      endDate: "2027-12-27",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-au-2027-12-28-st-stephen-s-day",
      name: "Boxing Day",
      region: "AU",
      countryCode: "AU",
      startDate: "2027-12-28",
      endDate: "2027-12-28",
      category: "civic",
      motif: "sun",
      callout: "Observe Boxing Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "St. Stephen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-01-01-new-year-s-day",
      name: "Confraterniza\xE7\xE3o Universal",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Confraterniza\xE7\xE3o Universal",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-02-16-carnival",
      name: "Carnaval",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-02-16",
      endDate: "2026-02-16",
      category: "civic",
      motif: "sun",
      callout: "Observe Carnaval",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Carnival",
        "Bank",
        "Optional"
      ]
    },
    {
      id: "holiday-br-2026-02-17-carnival",
      name: "Carnaval",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-02-17",
      endDate: "2026-02-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Carnaval",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Carnival",
        "Bank",
        "Optional"
      ]
    },
    {
      id: "holiday-br-2026-04-03-good-friday",
      name: "Sexta-feira Santa",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-04-03",
      endDate: "2026-04-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Sexta-feira Santa",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-04-05-easter-sunday",
      name: "Domingo de P\xE1scoa",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-04-05",
      endDate: "2026-04-05",
      category: "civic",
      motif: "sun",
      callout: "Observe Domingo de P\xE1scoa",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Sunday",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-04-21-tiradentes",
      name: "Dia de Tiradentes",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-04-21",
      endDate: "2026-04-21",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia de Tiradentes",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Tiradentes",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-05-01-labour-day",
      name: "Dia do Trabalhador",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-05-01",
      endDate: "2026-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia do Trabalhador",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-06-04-corpus-christi",
      name: "Corpus Christi",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-06-04",
      endDate: "2026-06-04",
      category: "civic",
      motif: "sun",
      callout: "Observe Corpus Christi",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Corpus Christi",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-07-09-constitutionalist-revolution-of-1932",
      name: "Revolu\xE7\xE3o Constitucionalista de 1932",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-07-09",
      endDate: "2026-07-09",
      category: "civic",
      motif: "sun",
      callout: "Observe Revolu\xE7\xE3o Constitucionalista de 1932",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Constitutionalist Revolution of 1932",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-09-07-independence-day",
      name: "Dia da Independ\xEAncia",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-09-07",
      endDate: "2026-09-07",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia da Independ\xEAncia",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Independence Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-10-12-our-lady-of-aparecida",
      name: "Nossa Senhora Aparecida",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-10-12",
      endDate: "2026-10-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Nossa Senhora Aparecida",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Our Lady of Aparecida",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-11-02-all-souls-day",
      name: "Dia de Finados",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-11-02",
      endDate: "2026-11-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia de Finados",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "All Souls' Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-11-15-republic-proclamation-day",
      name: "Proclama\xE7\xE3o da Rep\xFAblica",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-11-15",
      endDate: "2026-11-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Proclama\xE7\xE3o da Rep\xFAblica",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Republic Proclamation Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-11-20-black-awareness-day",
      name: "Dia da Consci\xEAncia Negra",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-11-20",
      endDate: "2026-11-20",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia da Consci\xEAncia Negra",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Black Awareness Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2026-12-25-christmas-day",
      name: "Natal",
      region: "BR",
      countryCode: "BR",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Natal",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-01-01-new-year-s-day",
      name: "Confraterniza\xE7\xE3o Universal",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Confraterniza\xE7\xE3o Universal",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-02-08-carnival",
      name: "Carnaval",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-02-08",
      endDate: "2027-02-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Carnaval",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Carnival",
        "Bank",
        "Optional"
      ]
    },
    {
      id: "holiday-br-2027-02-09-carnival",
      name: "Carnaval",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-02-09",
      endDate: "2027-02-09",
      category: "civic",
      motif: "sun",
      callout: "Observe Carnaval",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Carnival",
        "Bank",
        "Optional"
      ]
    },
    {
      id: "holiday-br-2027-03-26-good-friday",
      name: "Sexta-feira Santa",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-03-26",
      endDate: "2027-03-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Sexta-feira Santa",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-03-28-easter-sunday",
      name: "Domingo de P\xE1scoa",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-03-28",
      endDate: "2027-03-28",
      category: "civic",
      motif: "sun",
      callout: "Observe Domingo de P\xE1scoa",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Sunday",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-04-21-tiradentes",
      name: "Dia de Tiradentes",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-04-21",
      endDate: "2027-04-21",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia de Tiradentes",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Tiradentes",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-05-01-labour-day",
      name: "Dia do Trabalhador",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-05-01",
      endDate: "2027-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia do Trabalhador",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-05-27-corpus-christi",
      name: "Corpus Christi",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-05-27",
      endDate: "2027-05-27",
      category: "civic",
      motif: "sun",
      callout: "Observe Corpus Christi",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Corpus Christi",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-07-09-constitutionalist-revolution-of-1932",
      name: "Revolu\xE7\xE3o Constitucionalista de 1932",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-07-09",
      endDate: "2027-07-09",
      category: "civic",
      motif: "sun",
      callout: "Observe Revolu\xE7\xE3o Constitucionalista de 1932",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Constitutionalist Revolution of 1932",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-09-07-independence-day",
      name: "Dia da Independ\xEAncia",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-09-07",
      endDate: "2027-09-07",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia da Independ\xEAncia",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Independence Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-10-12-our-lady-of-aparecida",
      name: "Nossa Senhora Aparecida",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-10-12",
      endDate: "2027-10-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Nossa Senhora Aparecida",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Our Lady of Aparecida",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-11-02-all-souls-day",
      name: "Dia de Finados",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-11-02",
      endDate: "2027-11-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia de Finados",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "All Souls' Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-11-15-republic-proclamation-day",
      name: "Proclama\xE7\xE3o da Rep\xFAblica",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-11-15",
      endDate: "2027-11-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Proclama\xE7\xE3o da Rep\xFAblica",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Republic Proclamation Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-11-20-black-awareness-day",
      name: "Dia da Consci\xEAncia Negra",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-11-20",
      endDate: "2027-11-20",
      category: "civic",
      motif: "sun",
      callout: "Observe Dia da Consci\xEAncia Negra",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Black Awareness Day",
        "Public"
      ]
    },
    {
      id: "holiday-br-2027-12-25-christmas-day",
      name: "Natal",
      region: "BR",
      countryCode: "BR",
      startDate: "2027-12-25",
      endDate: "2027-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Natal",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-02-16-family-day",
      name: "Family Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-02-16",
      endDate: "2026-02-16",
      category: "civic",
      motif: "sun",
      callout: "Observe Family Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Family Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-02-16-heritage-day",
      name: "Heritage Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-02-16",
      endDate: "2026-02-16",
      category: "civic",
      motif: "sun",
      callout: "Observe Heritage Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Heritage Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-02-16-islander-day",
      name: "Islander Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-02-16",
      endDate: "2026-02-16",
      category: "civic",
      motif: "sun",
      callout: "Observe Islander Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Islander Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-02-16-louis-riel-day",
      name: "Louis Riel Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-02-16",
      endDate: "2026-02-16",
      category: "civic",
      motif: "sun",
      callout: "Observe Louis Riel Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Louis Riel Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-03-17-saint-patrick-s-day",
      name: "Saint Patrick's Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-03-17",
      endDate: "2026-03-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Saint Patrick's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saint Patrick's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-04-03-good-friday",
      name: "Good Friday",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-04-03",
      endDate: "2026-04-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-04-06-easter-monday",
      name: "Easter Monday",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-04-06",
      endDate: "2026-04-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Monday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-04-23-saint-george-s-day",
      name: "Saint George's Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-04-23",
      endDate: "2026-04-23",
      category: "civic",
      motif: "sun",
      callout: "Observe Saint George's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saint George's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-05-18-national-patriots-day",
      name: "National Patriots' Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-05-18",
      endDate: "2026-05-18",
      category: "civic",
      motif: "sun",
      callout: "Observe National Patriots' Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Patriots' Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-05-18-victoria-day",
      name: "Victoria Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-05-18",
      endDate: "2026-05-18",
      category: "civic",
      motif: "sun",
      callout: "Observe Victoria Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Victoria Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-06-21-national-aboriginal-day",
      name: "National Aboriginal Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-06-21",
      endDate: "2026-06-21",
      category: "civic",
      motif: "sun",
      callout: "Observe National Aboriginal Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Aboriginal Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-06-24-discovery-day",
      name: "Discovery Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-06-24",
      endDate: "2026-06-24",
      category: "civic",
      motif: "sun",
      callout: "Observe Discovery Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Discovery Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-06-24-national-holiday",
      name: "F\xEAte nationale du Qu\xE9bec",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-06-24",
      endDate: "2026-06-24",
      category: "civic",
      motif: "sun",
      callout: "Observe F\xEAte nationale du Qu\xE9bec",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-07-01-canada-day",
      name: "Canada Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-07-01",
      endDate: "2026-07-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Canada Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Canada Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-07-12-orangemen-s-day",
      name: "Orangemen's Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-07-12",
      endDate: "2026-07-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Orangemen's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Orangemen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-08-03-british-columbia-day",
      name: "British Columbia Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-08-03",
      endDate: "2026-08-03",
      category: "civic",
      motif: "sun",
      callout: "Observe British Columbia Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "British Columbia Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-08-03-civic-holiday",
      name: "Civic Holiday",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-08-03",
      endDate: "2026-08-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Civic Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Civic Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-08-03-heritage-day",
      name: "Heritage Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-08-03",
      endDate: "2026-08-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Heritage Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Heritage Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-08-03-natal-day",
      name: "Natal Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-08-03",
      endDate: "2026-08-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Natal Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Natal Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-08-03-new-brunswick-day",
      name: "New Brunswick Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-08-03",
      endDate: "2026-08-03",
      category: "civic",
      motif: "sun",
      callout: "Observe New Brunswick Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Brunswick Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-08-03-saskatchewan-day",
      name: "Saskatchewan Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-08-03",
      endDate: "2026-08-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Saskatchewan Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saskatchewan Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-08-17-discovery-day",
      name: "Discovery Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-08-17",
      endDate: "2026-08-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Discovery Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Discovery Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-08-17-gold-cup-parade-day",
      name: "Gold Cup Parade Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-08-17",
      endDate: "2026-08-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Gold Cup Parade Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Gold Cup Parade Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-09-07-labour-day",
      name: "Labour Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-09-07",
      endDate: "2026-09-07",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-09-30-national-day-for-truth-and-reconciliation",
      name: "National Day for Truth and Reconciliation",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-09-30",
      endDate: "2026-09-30",
      category: "civic",
      motif: "sun",
      callout: "Observe National Day for Truth and Reconciliation",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Day for Truth and Reconciliation",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-10-12-thanksgiving",
      name: "Thanksgiving",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-10-12",
      endDate: "2026-10-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Thanksgiving",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Thanksgiving",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-11-11-armistice-day",
      name: "Armistice Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-11-11",
      endDate: "2026-11-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Armistice Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Armistice Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-11-11-remembrance-day",
      name: "Remembrance Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-11-11",
      endDate: "2026-11-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Remembrance Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Remembrance Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-12-25-christmas-day",
      name: "Christmas Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2026-12-26-st-stephen-s-day",
      name: "Boxing Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2026-12-26",
      endDate: "2026-12-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Boxing Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "St. Stephen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-02-15-family-day",
      name: "Family Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-02-15",
      endDate: "2027-02-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Family Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Family Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-02-15-heritage-day",
      name: "Heritage Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-02-15",
      endDate: "2027-02-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Heritage Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Heritage Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-02-15-islander-day",
      name: "Islander Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-02-15",
      endDate: "2027-02-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Islander Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Islander Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-02-15-louis-riel-day",
      name: "Louis Riel Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-02-15",
      endDate: "2027-02-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Louis Riel Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Louis Riel Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-03-17-saint-patrick-s-day",
      name: "Saint Patrick's Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-03-17",
      endDate: "2027-03-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Saint Patrick's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saint Patrick's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-03-26-good-friday",
      name: "Good Friday",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-03-26",
      endDate: "2027-03-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-03-29-easter-monday",
      name: "Easter Monday",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-03-29",
      endDate: "2027-03-29",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Monday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-04-23-saint-george-s-day",
      name: "Saint George's Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-04-23",
      endDate: "2027-04-23",
      category: "civic",
      motif: "sun",
      callout: "Observe Saint George's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saint George's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-05-24-national-patriots-day",
      name: "National Patriots' Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-05-24",
      endDate: "2027-05-24",
      category: "civic",
      motif: "sun",
      callout: "Observe National Patriots' Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Patriots' Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-05-24-victoria-day",
      name: "Victoria Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-05-24",
      endDate: "2027-05-24",
      category: "civic",
      motif: "sun",
      callout: "Observe Victoria Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Victoria Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-06-21-national-aboriginal-day",
      name: "National Aboriginal Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-06-21",
      endDate: "2027-06-21",
      category: "civic",
      motif: "sun",
      callout: "Observe National Aboriginal Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Aboriginal Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-06-24-discovery-day",
      name: "Discovery Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-06-24",
      endDate: "2027-06-24",
      category: "civic",
      motif: "sun",
      callout: "Observe Discovery Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Discovery Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-06-24-national-holiday",
      name: "F\xEAte nationale du Qu\xE9bec",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-06-24",
      endDate: "2027-06-24",
      category: "civic",
      motif: "sun",
      callout: "Observe F\xEAte nationale du Qu\xE9bec",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-07-01-canada-day",
      name: "Canada Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-07-01",
      endDate: "2027-07-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Canada Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Canada Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-07-12-orangemen-s-day",
      name: "Orangemen's Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-07-12",
      endDate: "2027-07-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Orangemen's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Orangemen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-08-02-british-columbia-day",
      name: "British Columbia Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-08-02",
      endDate: "2027-08-02",
      category: "civic",
      motif: "sun",
      callout: "Observe British Columbia Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "British Columbia Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-08-02-civic-holiday",
      name: "Civic Holiday",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-08-02",
      endDate: "2027-08-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Civic Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Civic Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-08-02-heritage-day",
      name: "Heritage Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-08-02",
      endDate: "2027-08-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Heritage Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Heritage Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-08-02-natal-day",
      name: "Natal Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-08-02",
      endDate: "2027-08-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Natal Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Natal Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-08-02-new-brunswick-day",
      name: "New Brunswick Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-08-02",
      endDate: "2027-08-02",
      category: "civic",
      motif: "sun",
      callout: "Observe New Brunswick Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Brunswick Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-08-02-saskatchewan-day",
      name: "Saskatchewan Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-08-02",
      endDate: "2027-08-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Saskatchewan Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saskatchewan Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-08-16-discovery-day",
      name: "Discovery Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-08-16",
      endDate: "2027-08-16",
      category: "civic",
      motif: "sun",
      callout: "Observe Discovery Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Discovery Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-08-16-gold-cup-parade-day",
      name: "Gold Cup Parade Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-08-16",
      endDate: "2027-08-16",
      category: "civic",
      motif: "sun",
      callout: "Observe Gold Cup Parade Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Gold Cup Parade Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-09-06-labour-day",
      name: "Labour Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-09-06",
      endDate: "2027-09-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-09-30-national-day-for-truth-and-reconciliation",
      name: "National Day for Truth and Reconciliation",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-09-30",
      endDate: "2027-09-30",
      category: "civic",
      motif: "sun",
      callout: "Observe National Day for Truth and Reconciliation",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Day for Truth and Reconciliation",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-10-11-thanksgiving",
      name: "Thanksgiving",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-10-11",
      endDate: "2027-10-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Thanksgiving",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Thanksgiving",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-11-11-armistice-day",
      name: "Armistice Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-11-11",
      endDate: "2027-11-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Armistice Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Armistice Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-11-11-remembrance-day",
      name: "Remembrance Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-11-11",
      endDate: "2027-11-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Remembrance Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Remembrance Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-12-25-christmas-day",
      name: "Christmas Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-12-25",
      endDate: "2027-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-ca-2027-12-26-st-stephen-s-day",
      name: "Boxing Day",
      region: "CA",
      countryCode: "CA",
      startDate: "2027-12-26",
      endDate: "2027-12-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Boxing Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "St. Stephen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-01-01-new-year-s-day",
      name: "Neujahr",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Neujahr",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-01-06-epiphany",
      name: "Heilige Drei K\xF6nige",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-01-06",
      endDate: "2026-01-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Heilige Drei K\xF6nige",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Epiphany",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-03-08-international-women-s-day",
      name: "Internationaler Frauentag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-03-08",
      endDate: "2026-03-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Internationaler Frauentag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "International Women's Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-04-03-good-friday",
      name: "Karfreitag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-04-03",
      endDate: "2026-04-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Karfreitag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-04-05-easter-sunday",
      name: "Ostersonntag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-04-05",
      endDate: "2026-04-05",
      category: "civic",
      motif: "sun",
      callout: "Observe Ostersonntag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Sunday",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-04-06-easter-monday",
      name: "Ostermontag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-04-06",
      endDate: "2026-04-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Ostermontag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-05-01-labour-day",
      name: "Tag der Arbeit",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-05-01",
      endDate: "2026-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Tag der Arbeit",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-05-14-ascension-day",
      name: "Christi Himmelfahrt",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-05-14",
      endDate: "2026-05-14",
      category: "civic",
      motif: "sun",
      callout: "Observe Christi Himmelfahrt",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Ascension Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-05-24-pentecost",
      name: "Pfingstsonntag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-05-24",
      endDate: "2026-05-24",
      category: "civic",
      motif: "sun",
      callout: "Observe Pfingstsonntag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Pentecost",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-05-25-whit-monday",
      name: "Pfingstmontag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-05-25",
      endDate: "2026-05-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Pfingstmontag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Whit Monday",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-06-04-corpus-christi",
      name: "Fronleichnam",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-06-04",
      endDate: "2026-06-04",
      category: "civic",
      motif: "sun",
      callout: "Observe Fronleichnam",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Corpus Christi",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-08-15-assumption-day",
      name: "Mari\xE4 Himmelfahrt",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-08-15",
      endDate: "2026-08-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Mari\xE4 Himmelfahrt",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Assumption Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-09-20-world-children-s-day",
      name: "Weltkindertag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-09-20",
      endDate: "2026-09-20",
      category: "civic",
      motif: "sun",
      callout: "Observe Weltkindertag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "World Children's Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-10-03-german-unity-day",
      name: "Tag der Deutschen Einheit",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-10-03",
      endDate: "2026-10-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Tag der Deutschen Einheit",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "German Unity Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-10-31-reformation-day",
      name: "Reformationstag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-10-31",
      endDate: "2026-10-31",
      category: "civic",
      motif: "sun",
      callout: "Observe Reformationstag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Reformation Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-11-01-all-saints-day",
      name: "Allerheiligen",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-11-01",
      endDate: "2026-11-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Allerheiligen",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "All Saints' Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-11-18-repentance-and-prayer-day",
      name: "Bu\xDF- und Bettag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-11-18",
      endDate: "2026-11-18",
      category: "civic",
      motif: "sun",
      callout: "Observe Bu\xDF- und Bettag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Repentance and Prayer Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-12-25-christmas-day",
      name: "Erster Weihnachtstag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Erster Weihnachtstag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2026-12-26-st-stephen-s-day",
      name: "Zweiter Weihnachtstag",
      region: "DE",
      countryCode: "DE",
      startDate: "2026-12-26",
      endDate: "2026-12-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Zweiter Weihnachtstag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "St. Stephen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-01-01-new-year-s-day",
      name: "Neujahr",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Neujahr",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-01-06-epiphany",
      name: "Heilige Drei K\xF6nige",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-01-06",
      endDate: "2027-01-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Heilige Drei K\xF6nige",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Epiphany",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-03-08-international-women-s-day",
      name: "Internationaler Frauentag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-03-08",
      endDate: "2027-03-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Internationaler Frauentag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "International Women's Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-03-26-good-friday",
      name: "Karfreitag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-03-26",
      endDate: "2027-03-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Karfreitag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-03-28-easter-sunday",
      name: "Ostersonntag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-03-28",
      endDate: "2027-03-28",
      category: "civic",
      motif: "sun",
      callout: "Observe Ostersonntag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Sunday",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-03-29-easter-monday",
      name: "Ostermontag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-03-29",
      endDate: "2027-03-29",
      category: "civic",
      motif: "sun",
      callout: "Observe Ostermontag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-05-01-labour-day",
      name: "Tag der Arbeit",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-05-01",
      endDate: "2027-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Tag der Arbeit",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-05-06-ascension-day",
      name: "Christi Himmelfahrt",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-05-06",
      endDate: "2027-05-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Christi Himmelfahrt",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Ascension Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-05-16-pentecost",
      name: "Pfingstsonntag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-05-16",
      endDate: "2027-05-16",
      category: "civic",
      motif: "sun",
      callout: "Observe Pfingstsonntag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Pentecost",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-05-17-whit-monday",
      name: "Pfingstmontag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-05-17",
      endDate: "2027-05-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Pfingstmontag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Whit Monday",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-05-27-corpus-christi",
      name: "Fronleichnam",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-05-27",
      endDate: "2027-05-27",
      category: "civic",
      motif: "sun",
      callout: "Observe Fronleichnam",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Corpus Christi",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-08-15-assumption-day",
      name: "Mari\xE4 Himmelfahrt",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-08-15",
      endDate: "2027-08-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Mari\xE4 Himmelfahrt",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Assumption Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-09-20-world-children-s-day",
      name: "Weltkindertag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-09-20",
      endDate: "2027-09-20",
      category: "civic",
      motif: "sun",
      callout: "Observe Weltkindertag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "World Children's Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-10-03-german-unity-day",
      name: "Tag der Deutschen Einheit",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-10-03",
      endDate: "2027-10-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Tag der Deutschen Einheit",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "German Unity Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-10-31-reformation-day",
      name: "Reformationstag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-10-31",
      endDate: "2027-10-31",
      category: "civic",
      motif: "sun",
      callout: "Observe Reformationstag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Reformation Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-11-01-all-saints-day",
      name: "Allerheiligen",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-11-01",
      endDate: "2027-11-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Allerheiligen",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "All Saints' Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-11-17-repentance-and-prayer-day",
      name: "Bu\xDF- und Bettag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-11-17",
      endDate: "2027-11-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Bu\xDF- und Bettag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Repentance and Prayer Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-12-25-christmas-day",
      name: "Erster Weihnachtstag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-12-25",
      endDate: "2027-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Erster Weihnachtstag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-de-2027-12-26-st-stephen-s-day",
      name: "Zweiter Weihnachtstag",
      region: "DE",
      countryCode: "DE",
      startDate: "2027-12-26",
      endDate: "2027-12-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Zweiter Weihnachtstag",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "St. Stephen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-01-01-new-year-s-day",
      name: "Jour de l'an",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Jour de l'an",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-04-06-easter-monday",
      name: "Lundi de P\xE2ques",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-04-06",
      endDate: "2026-04-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Lundi de P\xE2ques",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-05-01-labour-day",
      name: "F\xEAte du Travail",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-05-01",
      endDate: "2026-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe F\xEAte du Travail",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-05-08-victory-in-europe-day",
      name: "Victoire 1945",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-05-08",
      endDate: "2026-05-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Victoire 1945",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Victory in Europe Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-05-14-ascension-day",
      name: "Ascension",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-05-14",
      endDate: "2026-05-14",
      category: "civic",
      motif: "sun",
      callout: "Observe Ascension",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Ascension Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-05-25-whit-monday",
      name: "Lundi de Pentec\xF4te",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-05-25",
      endDate: "2026-05-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Lundi de Pentec\xF4te",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Whit Monday",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-07-14-bastille-day",
      name: "F\xEAte nationale",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-07-14",
      endDate: "2026-07-14",
      category: "civic",
      motif: "sun",
      callout: "Observe F\xEAte nationale",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Bastille Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-08-15-assumption-day",
      name: "Assomption",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-08-15",
      endDate: "2026-08-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Assomption",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Assumption Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-11-01-all-saints-day",
      name: "Toussaint",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-11-01",
      endDate: "2026-11-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Toussaint",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "All Saints' Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-11-11-armistice-day",
      name: "Armistice 1918",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-11-11",
      endDate: "2026-11-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Armistice 1918",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Armistice Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2026-12-25-christmas-day",
      name: "No\xEBl",
      region: "FR",
      countryCode: "FR",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe No\xEBl",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-01-01-new-year-s-day",
      name: "Jour de l'an",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Jour de l'an",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-03-29-easter-monday",
      name: "Lundi de P\xE2ques",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-03-29",
      endDate: "2027-03-29",
      category: "civic",
      motif: "sun",
      callout: "Observe Lundi de P\xE2ques",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-05-01-labour-day",
      name: "F\xEAte du Travail",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-05-01",
      endDate: "2027-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe F\xEAte du Travail",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-05-06-ascension-day",
      name: "Ascension",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-05-06",
      endDate: "2027-05-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Ascension",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Ascension Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-05-08-victory-in-europe-day",
      name: "Victoire 1945",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-05-08",
      endDate: "2027-05-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Victoire 1945",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Victory in Europe Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-05-17-whit-monday",
      name: "Lundi de Pentec\xF4te",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-05-17",
      endDate: "2027-05-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Lundi de Pentec\xF4te",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Whit Monday",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-07-14-bastille-day",
      name: "F\xEAte nationale",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-07-14",
      endDate: "2027-07-14",
      category: "civic",
      motif: "sun",
      callout: "Observe F\xEAte nationale",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Bastille Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-08-15-assumption-day",
      name: "Assomption",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-08-15",
      endDate: "2027-08-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Assomption",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Assumption Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-11-01-all-saints-day",
      name: "Toussaint",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-11-01",
      endDate: "2027-11-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Toussaint",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "All Saints' Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-11-11-armistice-day",
      name: "Armistice 1918",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-11-11",
      endDate: "2027-11-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Armistice 1918",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Armistice Day",
        "Public"
      ]
    },
    {
      id: "holiday-fr-2027-12-25-christmas-day",
      name: "No\xEBl",
      region: "FR",
      countryCode: "FR",
      startDate: "2027-12-25",
      endDate: "2027-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe No\xEBl",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-01-02-2-january",
      name: "2 January",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-01-02",
      endDate: "2026-01-02",
      category: "civic",
      motif: "sun",
      callout: "Observe 2 January",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "2 January",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-03-17-saint-patrick-s-day",
      name: "Saint Patrick's Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-03-17",
      endDate: "2026-03-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Saint Patrick's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saint Patrick's Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-04-03-good-friday",
      name: "Good Friday",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-04-03",
      endDate: "2026-04-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-04-06-easter-monday",
      name: "Easter Monday",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-04-06",
      endDate: "2026-04-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Monday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-05-04-early-may-bank-holiday",
      name: "Early May Bank Holiday",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-05-04",
      endDate: "2026-05-04",
      category: "civic",
      motif: "sun",
      callout: "Observe Early May Bank Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Early May Bank Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-05-25-spring-bank-holiday",
      name: "Spring Bank Holiday",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-05-25",
      endDate: "2026-05-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Spring Bank Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Spring Bank Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-06-15-world-cup-bank-holiday",
      name: "World Cup Bank Holiday",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-06-15",
      endDate: "2026-06-15",
      category: "civic",
      motif: "sun",
      callout: "Observe World Cup Bank Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "World Cup Bank Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-07-13-battle-of-the-boyne",
      name: "Battle of the Boyne",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-07-13",
      endDate: "2026-07-13",
      category: "civic",
      motif: "sun",
      callout: "Observe Battle of the Boyne",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Battle of the Boyne",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-08-03-summer-bank-holiday",
      name: "Summer Bank Holiday",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-08-03",
      endDate: "2026-08-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Summer Bank Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Summer Bank Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-08-31-summer-bank-holiday",
      name: "Summer Bank Holiday",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-08-31",
      endDate: "2026-08-31",
      category: "civic",
      motif: "sun",
      callout: "Observe Summer Bank Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Summer Bank Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-11-30-saint-andrew-s-day",
      name: "Saint Andrew's Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-11-30",
      endDate: "2026-11-30",
      category: "civic",
      motif: "sun",
      callout: "Observe Saint Andrew's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saint Andrew's Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-12-25-christmas-day",
      name: "Christmas Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2026-12-28-st-stephen-s-day",
      name: "Boxing Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2026-12-28",
      endDate: "2026-12-28",
      category: "civic",
      motif: "sun",
      callout: "Observe Boxing Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "St. Stephen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-01-02-2-january",
      name: "2 January",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-01-02",
      endDate: "2027-01-02",
      category: "civic",
      motif: "sun",
      callout: "Observe 2 January",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "2 January",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-03-17-saint-patrick-s-day",
      name: "Saint Patrick's Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-03-17",
      endDate: "2027-03-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Saint Patrick's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saint Patrick's Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-03-26-good-friday",
      name: "Good Friday",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-03-26",
      endDate: "2027-03-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-03-29-easter-monday",
      name: "Easter Monday",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-03-29",
      endDate: "2027-03-29",
      category: "civic",
      motif: "sun",
      callout: "Observe Easter Monday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Easter Monday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-05-03-early-may-bank-holiday",
      name: "Early May Bank Holiday",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-05-03",
      endDate: "2027-05-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Early May Bank Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Early May Bank Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-05-31-spring-bank-holiday",
      name: "Spring Bank Holiday",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-05-31",
      endDate: "2027-05-31",
      category: "civic",
      motif: "sun",
      callout: "Observe Spring Bank Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Spring Bank Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-07-12-battle-of-the-boyne",
      name: "Battle of the Boyne",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-07-12",
      endDate: "2027-07-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Battle of the Boyne",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Battle of the Boyne",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-08-02-summer-bank-holiday",
      name: "Summer Bank Holiday",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-08-02",
      endDate: "2027-08-02",
      category: "civic",
      motif: "sun",
      callout: "Observe Summer Bank Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Summer Bank Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-08-30-summer-bank-holiday",
      name: "Summer Bank Holiday",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-08-30",
      endDate: "2027-08-30",
      category: "civic",
      motif: "sun",
      callout: "Observe Summer Bank Holiday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Summer Bank Holiday",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-11-30-saint-andrew-s-day",
      name: "Saint Andrew's Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-11-30",
      endDate: "2027-11-30",
      category: "civic",
      motif: "sun",
      callout: "Observe Saint Andrew's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Saint Andrew's Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-12-27-christmas-day",
      name: "Christmas Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-12-27",
      endDate: "2027-12-27",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-gb-2027-12-28-st-stephen-s-day",
      name: "Boxing Day",
      region: "GB",
      countryCode: "GB",
      startDate: "2027-12-28",
      endDate: "2027-12-28",
      category: "civic",
      motif: "sun",
      callout: "Observe Boxing Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "St. Stephen's Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-01-01-new-year-s-day",
      name: "\u5143\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe \u5143\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-01-12-coming-of-age-day",
      name: "\u6210\u4EBA\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-01-12",
      endDate: "2026-01-12",
      category: "civic",
      motif: "sun",
      callout: "Observe \u6210\u4EBA\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Coming of Age Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-02-11-foundation-day",
      name: "\u5EFA\u56FD\u8A18\u5FF5\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-02-11",
      endDate: "2026-02-11",
      category: "civic",
      motif: "sun",
      callout: "Observe \u5EFA\u56FD\u8A18\u5FF5\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Foundation Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-02-23-the-emperor-s-birthday",
      name: "\u5929\u7687\u8A95\u751F\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-02-23",
      endDate: "2026-02-23",
      category: "civic",
      motif: "sun",
      callout: "Observe \u5929\u7687\u8A95\u751F\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "The Emperor's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-03-20-vernal-equinox-day",
      name: "\u6625\u5206\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-03-20",
      endDate: "2026-03-20",
      category: "civic",
      motif: "sun",
      callout: "Observe \u6625\u5206\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Vernal Equinox Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-04-29-sh-wa-day",
      name: "\u662D\u548C\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-04-29",
      endDate: "2026-04-29",
      category: "civic",
      motif: "sun",
      callout: "Observe \u662D\u548C\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Sh\u014Dwa Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-05-04-greenery-day",
      name: "\u307F\u3069\u308A\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-05-04",
      endDate: "2026-05-04",
      category: "civic",
      motif: "sun",
      callout: "Observe \u307F\u3069\u308A\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Greenery Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-05-05-children-s-day",
      name: "\u3053\u3069\u3082\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-05-05",
      endDate: "2026-05-05",
      category: "civic",
      motif: "sun",
      callout: "Observe \u3053\u3069\u3082\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Children's Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-05-06-constitution-memorial-day",
      name: "\u61B2\u6CD5\u8A18\u5FF5\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-05-06",
      endDate: "2026-05-06",
      category: "civic",
      motif: "sun",
      callout: "Observe \u61B2\u6CD5\u8A18\u5FF5\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Constitution Memorial Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-07-20-marine-day",
      name: "\u6D77\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-07-20",
      endDate: "2026-07-20",
      category: "civic",
      motif: "sun",
      callout: "Observe \u6D77\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Marine Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-08-11-mountain-day",
      name: "\u5C71\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-08-11",
      endDate: "2026-08-11",
      category: "civic",
      motif: "sun",
      callout: "Observe \u5C71\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Mountain Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-09-21-respect-for-the-aged-day",
      name: "\u656C\u8001\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-09-21",
      endDate: "2026-09-21",
      category: "civic",
      motif: "sun",
      callout: "Observe \u656C\u8001\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Respect for the Aged Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-09-23-autumnal-equinox-day",
      name: "\u79CB\u5206\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-09-23",
      endDate: "2026-09-23",
      category: "civic",
      motif: "sun",
      callout: "Observe \u79CB\u5206\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Autumnal Equinox Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-10-12-sports-day",
      name: "\u30B9\u30DD\u30FC\u30C4\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-10-12",
      endDate: "2026-10-12",
      category: "civic",
      motif: "sun",
      callout: "Observe \u30B9\u30DD\u30FC\u30C4\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Sports Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-11-03-culture-day",
      name: "\u6587\u5316\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-11-03",
      endDate: "2026-11-03",
      category: "civic",
      motif: "sun",
      callout: "Observe \u6587\u5316\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Culture Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2026-11-23-labour-thanksgiving-day",
      name: "\u52E4\u52B4\u611F\u8B1D\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2026-11-23",
      endDate: "2026-11-23",
      category: "civic",
      motif: "sun",
      callout: "Observe \u52E4\u52B4\u611F\u8B1D\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Thanksgiving Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-01-01-new-year-s-day",
      name: "\u5143\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe \u5143\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-01-11-coming-of-age-day",
      name: "\u6210\u4EBA\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-01-11",
      endDate: "2027-01-11",
      category: "civic",
      motif: "sun",
      callout: "Observe \u6210\u4EBA\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Coming of Age Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-02-11-foundation-day",
      name: "\u5EFA\u56FD\u8A18\u5FF5\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-02-11",
      endDate: "2027-02-11",
      category: "civic",
      motif: "sun",
      callout: "Observe \u5EFA\u56FD\u8A18\u5FF5\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Foundation Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-02-23-the-emperor-s-birthday",
      name: "\u5929\u7687\u8A95\u751F\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-02-23",
      endDate: "2027-02-23",
      category: "civic",
      motif: "sun",
      callout: "Observe \u5929\u7687\u8A95\u751F\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "The Emperor's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-03-21-vernal-equinox-day",
      name: "\u6625\u5206\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-03-21",
      endDate: "2027-03-21",
      category: "civic",
      motif: "sun",
      callout: "Observe \u6625\u5206\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Vernal Equinox Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-04-29-sh-wa-day",
      name: "\u662D\u548C\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-04-29",
      endDate: "2027-04-29",
      category: "civic",
      motif: "sun",
      callout: "Observe \u662D\u548C\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Sh\u014Dwa Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-05-03-constitution-memorial-day",
      name: "\u61B2\u6CD5\u8A18\u5FF5\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-05-03",
      endDate: "2027-05-03",
      category: "civic",
      motif: "sun",
      callout: "Observe \u61B2\u6CD5\u8A18\u5FF5\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Constitution Memorial Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-05-04-greenery-day",
      name: "\u307F\u3069\u308A\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-05-04",
      endDate: "2027-05-04",
      category: "civic",
      motif: "sun",
      callout: "Observe \u307F\u3069\u308A\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Greenery Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-05-05-children-s-day",
      name: "\u3053\u3069\u3082\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-05-05",
      endDate: "2027-05-05",
      category: "civic",
      motif: "sun",
      callout: "Observe \u3053\u3069\u3082\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Children's Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-07-19-marine-day",
      name: "\u6D77\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-07-19",
      endDate: "2027-07-19",
      category: "civic",
      motif: "sun",
      callout: "Observe \u6D77\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Marine Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-08-11-mountain-day",
      name: "\u5C71\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-08-11",
      endDate: "2027-08-11",
      category: "civic",
      motif: "sun",
      callout: "Observe \u5C71\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Mountain Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-09-20-respect-for-the-aged-day",
      name: "\u656C\u8001\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-09-20",
      endDate: "2027-09-20",
      category: "civic",
      motif: "sun",
      callout: "Observe \u656C\u8001\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Respect for the Aged Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-09-23-autumnal-equinox-day",
      name: "\u79CB\u5206\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-09-23",
      endDate: "2027-09-23",
      category: "civic",
      motif: "sun",
      callout: "Observe \u79CB\u5206\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Autumnal Equinox Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-10-11-sports-day",
      name: "\u30B9\u30DD\u30FC\u30C4\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-10-11",
      endDate: "2027-10-11",
      category: "civic",
      motif: "sun",
      callout: "Observe \u30B9\u30DD\u30FC\u30C4\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Sports Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-11-03-culture-day",
      name: "\u6587\u5316\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-11-03",
      endDate: "2027-11-03",
      category: "civic",
      motif: "sun",
      callout: "Observe \u6587\u5316\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Culture Day",
        "Public"
      ]
    },
    {
      id: "holiday-jp-2027-11-23-labour-thanksgiving-day",
      name: "\u52E4\u52B4\u611F\u8B1D\u306E\u65E5",
      region: "JP",
      countryCode: "JP",
      startDate: "2027-11-23",
      endDate: "2027-11-23",
      category: "civic",
      motif: "sun",
      callout: "Observe \u52E4\u52B4\u611F\u8B1D\u306E\u65E5",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Thanksgiving Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-01-01-new-year-s-day",
      name: "\uC0C8\uD574",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC0C8\uD574",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-02-16-lunar-new-year",
      name: "\uC124\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-02-16",
      endDate: "2026-02-16",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC124\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Lunar New Year",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-02-17-lunar-new-year",
      name: "\uC124\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-02-17",
      endDate: "2026-02-17",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC124\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Lunar New Year",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-02-18-lunar-new-year",
      name: "\uC124\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-02-18",
      endDate: "2026-02-18",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC124\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Lunar New Year",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-03-02-independence-movement-day",
      name: "3\xB71\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-03-02",
      endDate: "2026-03-02",
      category: "civic",
      motif: "sun",
      callout: "Observe 3\xB71\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Independence Movement Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-05-01-labour-day",
      name: "\uB178\uB3D9\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-05-01",
      endDate: "2026-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe \uB178\uB3D9\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-05-05-children-s-day",
      name: "\uC5B4\uB9B0\uC774\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-05-05",
      endDate: "2026-05-05",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC5B4\uB9B0\uC774\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Children's Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-05-25-buddha-s-birthday",
      name: "\uBD80\uCC98\uB2D8 \uC624\uC2E0 \uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-05-25",
      endDate: "2026-05-25",
      category: "civic",
      motif: "sun",
      callout: "Observe \uBD80\uCC98\uB2D8 \uC624\uC2E0 \uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Buddha's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-06-03-local-election-day",
      name: "\uC9C0\uBC29 \uC120\uAC70\uC77C",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-06-03",
      endDate: "2026-06-03",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC9C0\uBC29 \uC120\uAC70\uC77C",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Local Election Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-06-06-memorial-day",
      name: "\uD604\uCDA9\uC77C",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-06-06",
      endDate: "2026-06-06",
      category: "civic",
      motif: "sun",
      callout: "Observe \uD604\uCDA9\uC77C",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Memorial Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-07-17-constitution-day",
      name: "\uC81C\uD5CC\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-07-17",
      endDate: "2026-07-17",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC81C\uD5CC\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Constitution Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-08-17-liberation-day",
      name: "\uAD11\uBCF5\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-08-17",
      endDate: "2026-08-17",
      category: "civic",
      motif: "sun",
      callout: "Observe \uAD11\uBCF5\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Liberation Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-09-24-chuseok",
      name: "\uCD94\uC11D",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-09-24",
      endDate: "2026-09-24",
      category: "civic",
      motif: "sun",
      callout: "Observe \uCD94\uC11D",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chuseok",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-09-25-chuseok",
      name: "\uCD94\uC11D",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-09-25",
      endDate: "2026-09-25",
      category: "civic",
      motif: "sun",
      callout: "Observe \uCD94\uC11D",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chuseok",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-09-26-chuseok",
      name: "\uCD94\uC11D",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-09-26",
      endDate: "2026-09-26",
      category: "civic",
      motif: "sun",
      callout: "Observe \uCD94\uC11D",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chuseok",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-10-05-national-foundation-day",
      name: "\uAC1C\uCC9C\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-10-05",
      endDate: "2026-10-05",
      category: "civic",
      motif: "sun",
      callout: "Observe \uAC1C\uCC9C\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Foundation Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-10-09-hangul-day",
      name: "\uD55C\uAE00\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-10-09",
      endDate: "2026-10-09",
      category: "civic",
      motif: "sun",
      callout: "Observe \uD55C\uAE00\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Hangul Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2026-12-25-christmas-day",
      name: "\uD06C\uB9AC\uC2A4\uB9C8\uC2A4",
      region: "KR",
      countryCode: "KR",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe \uD06C\uB9AC\uC2A4\uB9C8\uC2A4",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-01-01-new-year-s-day",
      name: "\uC0C8\uD574",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC0C8\uD574",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-02-06-lunar-new-year",
      name: "\uC124\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-02-06",
      endDate: "2027-02-06",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC124\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Lunar New Year",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-02-08-lunar-new-year",
      name: "\uC124\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-02-08",
      endDate: "2027-02-08",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC124\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Lunar New Year",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-02-09-lunar-new-year",
      name: "\uC124\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-02-09",
      endDate: "2027-02-09",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC124\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Lunar New Year",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-03-01-independence-movement-day",
      name: "3\xB71\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-03-01",
      endDate: "2027-03-01",
      category: "civic",
      motif: "sun",
      callout: "Observe 3\xB71\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Independence Movement Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-05-03-labour-day",
      name: "\uB178\uB3D9\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-05-03",
      endDate: "2027-05-03",
      category: "civic",
      motif: "sun",
      callout: "Observe \uB178\uB3D9\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-05-05-children-s-day",
      name: "\uC5B4\uB9B0\uC774\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-05-05",
      endDate: "2027-05-05",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC5B4\uB9B0\uC774\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Children's Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-05-13-buddha-s-birthday",
      name: "\uBD80\uCC98\uB2D8 \uC624\uC2E0 \uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-05-13",
      endDate: "2027-05-13",
      category: "civic",
      motif: "sun",
      callout: "Observe \uBD80\uCC98\uB2D8 \uC624\uC2E0 \uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Buddha's Birthday",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-06-06-memorial-day",
      name: "\uD604\uCDA9\uC77C",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-06-06",
      endDate: "2027-06-06",
      category: "civic",
      motif: "sun",
      callout: "Observe \uD604\uCDA9\uC77C",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Memorial Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-07-19-constitution-day",
      name: "\uC81C\uD5CC\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-07-19",
      endDate: "2027-07-19",
      category: "civic",
      motif: "sun",
      callout: "Observe \uC81C\uD5CC\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Constitution Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-08-16-liberation-day",
      name: "\uAD11\uBCF5\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-08-16",
      endDate: "2027-08-16",
      category: "civic",
      motif: "sun",
      callout: "Observe \uAD11\uBCF5\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Liberation Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-09-14-chuseok",
      name: "\uCD94\uC11D",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-09-14",
      endDate: "2027-09-14",
      category: "civic",
      motif: "sun",
      callout: "Observe \uCD94\uC11D",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chuseok",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-09-15-chuseok",
      name: "\uCD94\uC11D",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-09-15",
      endDate: "2027-09-15",
      category: "civic",
      motif: "sun",
      callout: "Observe \uCD94\uC11D",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chuseok",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-09-16-chuseok",
      name: "\uCD94\uC11D",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-09-16",
      endDate: "2027-09-16",
      category: "civic",
      motif: "sun",
      callout: "Observe \uCD94\uC11D",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chuseok",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-10-04-national-foundation-day",
      name: "\uAC1C\uCC9C\uC808",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-10-04",
      endDate: "2027-10-04",
      category: "civic",
      motif: "sun",
      callout: "Observe \uAC1C\uCC9C\uC808",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Foundation Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-10-11-hangul-day",
      name: "\uD55C\uAE00\uB0A0",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-10-11",
      endDate: "2027-10-11",
      category: "civic",
      motif: "sun",
      callout: "Observe \uD55C\uAE00\uB0A0",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Hangul Day",
        "Public"
      ]
    },
    {
      id: "holiday-kr-2027-12-27-christmas-day",
      name: "\uD06C\uB9AC\uC2A4\uB9C8\uC2A4",
      region: "KR",
      countryCode: "KR",
      startDate: "2027-12-27",
      endDate: "2027-12-27",
      category: "civic",
      motif: "sun",
      callout: "Observe \uD06C\uB9AC\uC2A4\uB9C8\uC2A4",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-01-01-new-year-s-day",
      name: "\u041D\u043E\u0432\u044B\u0439 \u0433\u043E\u0434",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u044B\u0439 \u0433\u043E\u0434",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-01-02-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-01-02",
      endDate: "2026-01-02",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-01-03-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-01-03",
      endDate: "2026-01-03",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-01-04-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-01-04",
      endDate: "2026-01-04",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-01-05-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-01-05",
      endDate: "2026-01-05",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-01-06-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-01-06",
      endDate: "2026-01-06",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-01-07-christmas-day-orthodox",
      name: "\u0420\u043E\u0436\u0434\u0435\u0441\u0442\u0432\u043E \u0425\u0440\u0438\u0441\u0442\u043E\u0432\u043E",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-01-07",
      endDate: "2026-01-07",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0420\u043E\u0436\u0434\u0435\u0441\u0442\u0432\u043E \u0425\u0440\u0438\u0441\u0442\u043E\u0432\u043E",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day (Orthodox)",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-02-23-defender-of-the-fatherland-day",
      name: "\u0414\u0435\u043D\u044C \u0437\u0430\u0449\u0438\u0442\u043D\u0438\u043A\u0430 \u041E\u0442\u0435\u0447\u0435\u0441\u0442\u0432\u0430",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-02-23",
      endDate: "2026-02-23",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u0437\u0430\u0449\u0438\u0442\u043D\u0438\u043A\u0430 \u041E\u0442\u0435\u0447\u0435\u0441\u0442\u0432\u0430",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Defender of the Fatherland Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-03-08-international-women-s-day",
      name: "\u041C\u0435\u0436\u0434\u0443\u043D\u0430\u0440\u043E\u0434\u043D\u044B\u0439 \u0436\u0435\u043D\u0441\u043A\u0438\u0439 \u0434\u0435\u043D\u044C",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-03-08",
      endDate: "2026-03-08",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041C\u0435\u0436\u0434\u0443\u043D\u0430\u0440\u043E\u0434\u043D\u044B\u0439 \u0436\u0435\u043D\u0441\u043A\u0438\u0439 \u0434\u0435\u043D\u044C",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "International Women's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-05-01-labour-day",
      name: "\u0414\u0435\u043D\u044C \u0442\u0440\u0443\u0434\u0430",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-05-01",
      endDate: "2026-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u0442\u0440\u0443\u0434\u0430",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-05-09-victory-day",
      name: "\u0414\u0435\u043D\u044C \u041F\u043E\u0431\u0435\u0434\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-05-09",
      endDate: "2026-05-09",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u041F\u043E\u0431\u0435\u0434\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Victory Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-06-12-russia-day",
      name: "\u0414\u0435\u043D\u044C \u0420\u043E\u0441\u0441\u0438\u0438",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-06-12",
      endDate: "2026-06-12",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u0420\u043E\u0441\u0441\u0438\u0438",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Russia Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2026-11-04-unity-day",
      name: "\u0414\u0435\u043D\u044C \u043D\u0430\u0440\u043E\u0434\u043D\u043E\u0433\u043E \u0435\u0434\u0438\u043D\u0441\u0442\u0432\u0430",
      region: "RU",
      countryCode: "RU",
      startDate: "2026-11-04",
      endDate: "2026-11-04",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u043D\u0430\u0440\u043E\u0434\u043D\u043E\u0433\u043E \u0435\u0434\u0438\u043D\u0441\u0442\u0432\u0430",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Unity Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-01-01-new-year-s-day",
      name: "\u041D\u043E\u0432\u044B\u0439 \u0433\u043E\u0434",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u044B\u0439 \u0433\u043E\u0434",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-01-02-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-01-02",
      endDate: "2027-01-02",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-01-03-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-01-03",
      endDate: "2027-01-03",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-01-04-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-01-04",
      endDate: "2027-01-04",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-01-05-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-01-05",
      endDate: "2027-01-05",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-01-06-new-year-holiday",
      name: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-01-06",
      endDate: "2027-01-06",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0435 \u043A\u0430\u043D\u0438\u043A\u0443\u043B\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year holiday",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-01-07-christmas-day-orthodox",
      name: "\u0420\u043E\u0436\u0434\u0435\u0441\u0442\u0432\u043E \u0425\u0440\u0438\u0441\u0442\u043E\u0432\u043E",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-01-07",
      endDate: "2027-01-07",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0420\u043E\u0436\u0434\u0435\u0441\u0442\u0432\u043E \u0425\u0440\u0438\u0441\u0442\u043E\u0432\u043E",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day (Orthodox)",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-02-23-defender-of-the-fatherland-day",
      name: "\u0414\u0435\u043D\u044C \u0437\u0430\u0449\u0438\u0442\u043D\u0438\u043A\u0430 \u041E\u0442\u0435\u0447\u0435\u0441\u0442\u0432\u0430",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-02-23",
      endDate: "2027-02-23",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u0437\u0430\u0449\u0438\u0442\u043D\u0438\u043A\u0430 \u041E\u0442\u0435\u0447\u0435\u0441\u0442\u0432\u0430",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Defender of the Fatherland Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-03-08-international-women-s-day",
      name: "\u041C\u0435\u0436\u0434\u0443\u043D\u0430\u0440\u043E\u0434\u043D\u044B\u0439 \u0436\u0435\u043D\u0441\u043A\u0438\u0439 \u0434\u0435\u043D\u044C",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-03-08",
      endDate: "2027-03-08",
      category: "civic",
      motif: "sun",
      callout: "Observe \u041C\u0435\u0436\u0434\u0443\u043D\u0430\u0440\u043E\u0434\u043D\u044B\u0439 \u0436\u0435\u043D\u0441\u043A\u0438\u0439 \u0434\u0435\u043D\u044C",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "International Women's Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-05-01-labour-day",
      name: "\u0414\u0435\u043D\u044C \u0442\u0440\u0443\u0434\u0430",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-05-01",
      endDate: "2027-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u0442\u0440\u0443\u0434\u0430",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-05-09-victory-day",
      name: "\u0414\u0435\u043D\u044C \u041F\u043E\u0431\u0435\u0434\u044B",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-05-09",
      endDate: "2027-05-09",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u041F\u043E\u0431\u0435\u0434\u044B",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Victory Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-06-12-russia-day",
      name: "\u0414\u0435\u043D\u044C \u0420\u043E\u0441\u0441\u0438\u0438",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-06-12",
      endDate: "2027-06-12",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u0420\u043E\u0441\u0441\u0438\u0438",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Russia Day",
        "Public"
      ]
    },
    {
      id: "holiday-ru-2027-11-04-unity-day",
      name: "\u0414\u0435\u043D\u044C \u043D\u0430\u0440\u043E\u0434\u043D\u043E\u0433\u043E \u0435\u0434\u0438\u043D\u0441\u0442\u0432\u0430",
      region: "RU",
      countryCode: "RU",
      startDate: "2027-11-04",
      endDate: "2027-11-04",
      category: "civic",
      motif: "sun",
      callout: "Observe \u0414\u0435\u043D\u044C \u043D\u0430\u0440\u043E\u0434\u043D\u043E\u0433\u043E \u0435\u0434\u0438\u043D\u0441\u0442\u0432\u0430",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Unity Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-02-17-chinese-new-year",
      name: "Chinese New Year",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-02-17",
      endDate: "2026-02-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Chinese New Year",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chinese New Year",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-02-18-chinese-new-year",
      name: "Chinese New Year",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-02-18",
      endDate: "2026-02-18",
      category: "civic",
      motif: "sun",
      callout: "Observe Chinese New Year",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chinese New Year",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-03-21-hari-raya-puasa",
      name: "Hari Raya Puasa",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-03-21",
      endDate: "2026-03-21",
      category: "civic",
      motif: "sun",
      callout: "Observe Hari Raya Puasa",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Hari Raya Puasa",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-04-03-good-friday",
      name: "Good Friday",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-04-03",
      endDate: "2026-04-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-05-01-labour-day",
      name: "Labour Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-05-01",
      endDate: "2026-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-05-27-hari-raya-haji",
      name: "Hari Raya Haji",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-05-27",
      endDate: "2026-05-27",
      category: "civic",
      motif: "sun",
      callout: "Observe Hari Raya Haji",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Hari Raya Haji",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-06-01-vesak-day",
      name: "Vesak Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-06-01",
      endDate: "2026-06-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Vesak Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Vesak Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-08-10-national-day",
      name: "National Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-08-10",
      endDate: "2026-08-10",
      category: "civic",
      motif: "sun",
      callout: "Observe National Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-11-09-deepavali",
      name: "Deepavali",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-11-09",
      endDate: "2026-11-09",
      category: "civic",
      motif: "sun",
      callout: "Observe Deepavali",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Deepavali",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2026-12-25-christmas-day",
      name: "Christmas Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-02-06-chinese-new-year",
      name: "Chinese New Year",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-02-06",
      endDate: "2027-02-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Chinese New Year",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chinese New Year",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-02-08-chinese-new-year",
      name: "Chinese New Year",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-02-08",
      endDate: "2027-02-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Chinese New Year",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Chinese New Year",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-03-10-hari-raya-puasa",
      name: "Hari Raya Puasa",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-03-10",
      endDate: "2027-03-10",
      category: "civic",
      motif: "sun",
      callout: "Observe Hari Raya Puasa",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Hari Raya Puasa",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-03-26-good-friday",
      name: "Good Friday",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-03-26",
      endDate: "2027-03-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-05-01-labour-day",
      name: "Labour Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-05-01",
      endDate: "2027-05-01",
      category: "civic",
      motif: "sun",
      callout: "Observe Labour Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-05-17-hari-raya-haji",
      name: "Hari Raya Haji",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-05-17",
      endDate: "2027-05-17",
      category: "civic",
      motif: "sun",
      callout: "Observe Hari Raya Haji",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Hari Raya Haji",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-05-20-vesak-day",
      name: "Vesak Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-05-20",
      endDate: "2027-05-20",
      category: "civic",
      motif: "sun",
      callout: "Observe Vesak Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Vesak Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-08-09-national-day",
      name: "National Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-08-09",
      endDate: "2027-08-09",
      category: "civic",
      motif: "sun",
      callout: "Observe National Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "National Day",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-10-28-deepavali",
      name: "Deepavali",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-10-28",
      endDate: "2027-10-28",
      category: "civic",
      motif: "sun",
      callout: "Observe Deepavali",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Deepavali",
        "Public"
      ]
    },
    {
      id: "holiday-sg-2027-12-25-christmas-day",
      name: "Christmas Day",
      region: "SG",
      countryCode: "SG",
      startDate: "2027-12-25",
      endDate: "2027-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public"
      ]
    },
    {
      id: "holiday-us-2026-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-01-01",
      endDate: "2026-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2026-01-19-martin-luther-king-jr-day",
      name: "Martin Luther King, Jr. Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-01-19",
      endDate: "2026-01-19",
      category: "civic",
      motif: "sun",
      callout: "Observe Martin Luther King, Jr. Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Martin Luther King, Jr. Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2026-02-12-lincoln-s-birthday",
      name: "Lincoln's Birthday",
      region: "US",
      countryCode: "US",
      startDate: "2026-02-12",
      endDate: "2026-02-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Lincoln's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Lincoln's Birthday",
        "Observance"
      ]
    },
    {
      id: "holiday-us-2026-02-16-presidents-day",
      name: "Washington's Birthday",
      region: "US",
      countryCode: "US",
      startDate: "2026-02-16",
      endDate: "2026-02-16",
      category: "civic",
      motif: "sun",
      callout: "Observe Washington's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Presidents Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2026-04-03-good-friday",
      name: "Good Friday",
      region: "US",
      countryCode: "US",
      startDate: "2026-04-03",
      endDate: "2026-04-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-us-2026-05-08-truman-day",
      name: "Truman Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-05-08",
      endDate: "2026-05-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Truman Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Truman Day",
        "School",
        "Authorities"
      ]
    },
    {
      id: "holiday-us-2026-05-25-memorial-day",
      name: "Memorial Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-05-25",
      endDate: "2026-05-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Memorial Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Memorial Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2026-06-19-juneteenth-national-independence-day",
      name: "Juneteenth National Independence Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-06-19",
      endDate: "2026-06-19",
      category: "civic",
      motif: "sun",
      callout: "Observe Juneteenth National Independence Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Juneteenth National Independence Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2026-07-03-independence-day",
      name: "Independence Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-07-03",
      endDate: "2026-07-03",
      category: "civic",
      motif: "sun",
      callout: "Observe Independence Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Independence Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2026-09-07-labour-day",
      name: "Labor Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-09-07",
      endDate: "2026-09-07",
      category: "civic",
      motif: "sun",
      callout: "Observe Labor Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2026-10-12-columbus-day",
      name: "Columbus Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-10-12",
      endDate: "2026-10-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Columbus Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Columbus Day",
        "Public"
      ]
    },
    {
      id: "holiday-us-2026-10-12-indigenous-peoples-day",
      name: "Indigenous Peoples' Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-10-12",
      endDate: "2026-10-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Indigenous Peoples' Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Indigenous Peoples' Day",
        "Public"
      ]
    },
    {
      id: "holiday-us-2026-11-11-veterans-day",
      name: "Veterans Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-11-11",
      endDate: "2026-11-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Veterans Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Veterans Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2026-11-26-thanksgiving-day",
      name: "Thanksgiving Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-11-26",
      endDate: "2026-11-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Thanksgiving Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Thanksgiving Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2026-12-25-christmas-day",
      name: "Christmas Day",
      region: "US",
      countryCode: "US",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-01-01-new-year-s-day",
      name: "New Year's Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-01-01",
      endDate: "2027-01-01",
      category: "civic",
      motif: "sun",
      callout: "Observe New Year's Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "New Year's Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-01-18-martin-luther-king-jr-day",
      name: "Martin Luther King, Jr. Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-01-18",
      endDate: "2027-01-18",
      category: "civic",
      motif: "sun",
      callout: "Observe Martin Luther King, Jr. Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Martin Luther King, Jr. Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-02-12-lincoln-s-birthday",
      name: "Lincoln's Birthday",
      region: "US",
      countryCode: "US",
      startDate: "2027-02-12",
      endDate: "2027-02-12",
      category: "civic",
      motif: "sun",
      callout: "Observe Lincoln's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Lincoln's Birthday",
        "Observance"
      ]
    },
    {
      id: "holiday-us-2027-02-15-presidents-day",
      name: "Washington's Birthday",
      region: "US",
      countryCode: "US",
      startDate: "2027-02-15",
      endDate: "2027-02-15",
      category: "civic",
      motif: "sun",
      callout: "Observe Washington's Birthday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Presidents Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-03-26-good-friday",
      name: "Good Friday",
      region: "US",
      countryCode: "US",
      startDate: "2027-03-26",
      endDate: "2027-03-26",
      category: "civic",
      motif: "sun",
      callout: "Observe Good Friday",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Good Friday",
        "Public"
      ]
    },
    {
      id: "holiday-us-2027-05-08-truman-day",
      name: "Truman Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-05-08",
      endDate: "2027-05-08",
      category: "civic",
      motif: "sun",
      callout: "Observe Truman Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Truman Day",
        "School",
        "Authorities"
      ]
    },
    {
      id: "holiday-us-2027-05-31-memorial-day",
      name: "Memorial Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-05-31",
      endDate: "2027-05-31",
      category: "civic",
      motif: "sun",
      callout: "Observe Memorial Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Memorial Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-06-18-juneteenth-national-independence-day",
      name: "Juneteenth National Independence Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-06-18",
      endDate: "2027-06-18",
      category: "civic",
      motif: "sun",
      callout: "Observe Juneteenth National Independence Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Juneteenth National Independence Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-07-05-independence-day",
      name: "Independence Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-07-05",
      endDate: "2027-07-05",
      category: "civic",
      motif: "sun",
      callout: "Observe Independence Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Independence Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-09-06-labour-day",
      name: "Labor Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-09-06",
      endDate: "2027-09-06",
      category: "civic",
      motif: "sun",
      callout: "Observe Labor Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Labour Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-10-11-columbus-day",
      name: "Columbus Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-10-11",
      endDate: "2027-10-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Columbus Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Columbus Day",
        "Public"
      ]
    },
    {
      id: "holiday-us-2027-10-11-indigenous-peoples-day",
      name: "Indigenous Peoples' Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-10-11",
      endDate: "2027-10-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Indigenous Peoples' Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Indigenous Peoples' Day",
        "Public"
      ]
    },
    {
      id: "holiday-us-2027-11-11-veterans-day",
      name: "Veterans Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-11-11",
      endDate: "2027-11-11",
      category: "civic",
      motif: "sun",
      callout: "Observe Veterans Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Veterans Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-11-25-thanksgiving-day",
      name: "Thanksgiving Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-11-25",
      endDate: "2027-11-25",
      category: "civic",
      motif: "sun",
      callout: "Observe Thanksgiving Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Thanksgiving Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "holiday-us-2027-12-24-christmas-day",
      name: "Christmas Day",
      region: "US",
      countryCode: "US",
      startDate: "2027-12-24",
      endDate: "2027-12-24",
      category: "civic",
      motif: "sun",
      callout: "Observe Christmas Day",
      themeKey: "editorial",
      priority: 60,
      tags: [
        "Christmas Day",
        "Public",
        "Bank"
      ]
    },
    {
      id: "in-diwali",
      name: "Diwali",
      region: "IN",
      countryCode: "IN",
      startDate: "10-20",
      endDate: "11-15",
      category: "cultural",
      motif: "diya",
      callout: "Celebrate the Festival of Lights",
      themeKey: "indiaFestive",
      priority: 100,
      tags: [
        "festival of lights",
        "deepavali"
      ]
    },
    {
      id: "in-holi",
      name: "Holi",
      region: "IN",
      countryCode: "IN",
      startDate: "03-01",
      endDate: "03-31",
      category: "cultural",
      motif: "diya",
      callout: "Celebrate color and spring",
      themeKey: "indiaFestive",
      priority: 85,
      tags: [
        "spring"
      ]
    },
    {
      id: "in-independence",
      name: "India Independence Day",
      region: "IN",
      countryCode: "IN",
      startDate: "08-15",
      endDate: "08-15",
      category: "civic",
      motif: "sun",
      callout: "Mark India's Independence Day",
      themeKey: "indiaFestive",
      priority: 80,
      tags: [
        "national day"
      ]
    },
    {
      id: "in-year-end",
      name: "India Year End Festival Season",
      region: "IN",
      countryCode: "IN",
      startDate: "12-01",
      endDate: "12-31",
      category: "cultural",
      motif: "lantern",
      callout: "Celebrate the year end festival season",
      themeKey: "indiaFestive",
      priority: 55,
      tags: [
        "year end"
      ]
    },
    {
      id: "jp-golden-week",
      name: "Golden Week",
      region: "JP",
      countryCode: "JP",
      startDate: "04-29",
      endDate: "05-05",
      category: "cultural",
      motif: "sun",
      callout: "Make the most of Golden Week",
      themeKey: "editorial",
      priority: 75,
      tags: [
        "holiday"
      ]
    },
    {
      id: "jp-new-year",
      name: "Japanese New Year",
      region: "JP",
      countryCode: "JP",
      startDate: "01-01",
      endDate: "01-03",
      category: "cultural",
      motif: "lantern",
      callout: "Welcome the New Year",
      themeKey: "arctic",
      priority: 80,
      tags: [
        "shogatsu"
      ]
    },
    {
      id: "jp-sakura",
      name: "Sakura Season",
      region: "JP",
      countryCode: "JP",
      startDate: "03-20",
      endDate: "04-30",
      category: "cultural",
      motif: "sakura",
      callout: "Welcome the cherry blossom season",
      themeKey: "sakura",
      priority: 90,
      tags: [
        "cherry blossom",
        "hanami"
      ]
    },
    {
      id: "kr-chuseok",
      name: "Chuseok Season",
      region: "KR",
      countryCode: "KR",
      startDate: "09-01",
      endDate: "10-15",
      category: "cultural",
      motif: "market",
      callout: "Celebrate the harvest season",
      themeKey: "harvest",
      priority: 80,
      tags: [
        "harvest festival"
      ]
    },
    {
      id: "ru-new-year",
      name: "Russian New Year",
      region: "RU",
      countryCode: "RU",
      startDate: "12-31",
      endDate: "01-08",
      category: "cultural",
      motif: "frost",
      callout: "Welcome the New Year",
      themeKey: "arctic",
      priority: 90,
      tags: [
        "winter"
      ]
    },
    {
      id: "sg-national-day",
      name: "Singapore National Day",
      region: "SG",
      countryCode: "SG",
      startDate: "08-09",
      endDate: "08-09",
      category: "civic",
      motif: "lantern",
      callout: "Celebrate Singapore National Day",
      themeKey: "editorial",
      priority: 75,
      tags: [
        "national day"
      ]
    },
    {
      id: "us-halloween",
      name: "Halloween",
      region: "US",
      countryCode: "US",
      startDate: "10-01",
      endDate: "10-31",
      category: "cultural",
      motif: "lantern",
      callout: "Explore the Halloween season",
      themeKey: "harvest",
      priority: 75,
      tags: [
        "autumn"
      ]
    },
    {
      id: "us-holiday-season",
      name: "US Holiday Season",
      region: "US",
      countryCode: "US",
      startDate: "12-01",
      endDate: "12-31",
      category: "cultural",
      motif: "frost",
      callout: "Celebrate the holiday season",
      themeKey: "holiday",
      priority: 70,
      tags: [
        "winter holiday"
      ]
    },
    {
      id: "us-independence",
      name: "US Independence Day",
      region: "US",
      countryCode: "US",
      startDate: "07-04",
      endDate: "07-04",
      category: "civic",
      motif: "sun",
      callout: "Celebrate Independence Day",
      themeKey: "editorial",
      priority: 80,
      tags: [
        "fourth of july"
      ]
    },
    {
      id: "us-thanksgiving",
      name: "Thanksgiving",
      region: "US",
      countryCode: "US",
      startDate: "11-20",
      endDate: "11-30",
      category: "cultural",
      motif: "market",
      callout: "Gather for Thanksgiving",
      themeKey: "harvest",
      priority: 85,
      tags: [
        "harvest"
      ]
    }
  ];

  // src/engine/regionalEvents.ts
  var palettes2 = {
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
    const theme = region === "IN" ? [3, 8, 9, 10, 11, 12].includes(month) ? palettes2.indiaFestive : palettes2.india : region === "JP" && motif === "sakura" ? palettes2.sakura : motif === "market" && (region === "DE" || region === "US") ? palettes2.harvest : region === "RU" || region === "JP" ? [1, 2, 12].includes(month) ? palettes2.arctic : palettes2.ice : [11, 12].includes(month) ? palettes2.holiday : palettes2.editorial;
    return { id: `${region.toLowerCase()}-${month}`, region, month, name, theme, festivalTag: `${region.toLowerCase()}-${month}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`, motif, callout: `${name} inspiration for ${region}`, illustrative: true };
  }));
  var themeByKey = {
    indiaFestive: palettes2.indiaFestive,
    sakura: palettes2.sakura,
    arctic: palettes2.arctic,
    editorial: palettes2.editorial,
    holiday: palettes2.holiday,
    harvest: palettes2.harvest
  };
  var rows = globalEventsCatalog_default;
  var GLOBAL_EVENTS = rows.map((row) => ({ ...row, theme: themeByKey[row.themeKey] ?? palettes2.editorial }));
  function dateParts(value, timeZone) {
    const date = value instanceof Date ? value : typeof value === "number" ? new Date(value) : new Date(value);
    if (!Number.isFinite(date.getTime())) return void 0;
    try {
      const parts = new Intl.DateTimeFormat("en", { year: "numeric", month: "2-digit", day: "2-digit", ...timeZone ? { timeZone } : {} }).formatToParts(date);
      return { year: Number(parts.find((part) => part.type === "year")?.value), month: Number(parts.find((part) => part.type === "month")?.value), day: Number(parts.find((part) => part.type === "day")?.value) };
    } catch {
      return void 0;
    }
  }
  function ordinal(month, day) {
    return month * 100 + day;
  }
  function eventContainsDate(event, parts) {
    const parse = (input) => {
      const monthDay = /^(\d{2})-(\d{2})$/.exec(input);
      if (monthDay) return { value: ordinal(Number(monthDay[1]), Number(monthDay[2])), fullDate: false };
      const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
      return iso ? { value: Number(iso[1]) * 1e4 + ordinal(Number(iso[2]), Number(iso[3])), fullDate: true } : void 0;
    };
    const start = parse(event.startDate);
    const end = parse(event.endDate);
    if (!start || !end || start.fullDate !== end.fullDate) return false;
    const value = start.fullDate ? parts.year * 1e4 + ordinal(parts.month, parts.day) : ordinal(parts.month, parts.day);
    return start.value <= end.value ? value >= start.value && value <= end.value : value >= start.value || value <= end.value;
  }
  function windowWidth(event) {
    const parse = (input) => {
      const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
      if (iso) return { value: Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])) / 864e5, fullDate: true };
      const monthDay = /^(\d{2})-(\d{2})$/.exec(input);
      return monthDay ? { value: ordinal(Number(monthDay[1]), Number(monthDay[2])), fullDate: false } : { value: 0, fullDate: false };
    };
    const start = parse(event.startDate);
    const end = parse(event.endDate);
    return start.fullDate && end.fullDate ? Math.abs(end.value - start.value) : start.value <= end.value ? end.value - start.value : 1231 - start.value + end.value;
  }
  function queryGlobalEvents(query = {}) {
    const selectedDate = query.date ?? query.now;
    const parts = selectedDate === void 0 ? void 0 : dateParts(selectedDate, query.timeZone);
    const search = query.search?.trim().toLocaleLowerCase();
    return GLOBAL_EVENTS.filter((event) => {
      if (query.region && event.region !== query.region && event.region !== "GLOBAL") return false;
      if (query.countryCode && event.countryCode !== query.countryCode.toUpperCase() && event.countryCode !== "GLOBAL") return false;
      if (query.category && event.category !== query.category) return false;
      if (query.motif && event.motif !== query.motif) return false;
      if (selectedDate !== void 0 && (!parts || !eventContainsDate(event, parts))) return false;
      if (search && ![event.name, event.callout, ...event.tags ?? []].some((value) => value.toLocaleLowerCase().includes(search))) return false;
      return true;
    }).sort((a, b) => {
      const countryA = query.countryCode && a.countryCode === query.countryCode.toUpperCase() ? 1 : 0;
      const countryB = query.countryCode && b.countryCode === query.countryCode.toUpperCase() ? 1 : 0;
      const regionA = query.region && a.region === query.region ? 1 : 0;
      const regionB = query.region && b.region === query.region ? 1 : 0;
      return countryB - countryA || regionB - regionA || windowWidth(a) - windowWidth(b) || b.priority - a.priority || a.id.localeCompare(b.id);
    });
  }
  function resolveRegionalEvent(region, now = Date.now(), timeZone) {
    const date = typeof now === "number" ? new Date(now) : now;
    if (!Number.isFinite(date.getTime())) return void 0;
    const parts = dateParts(date, timeZone);
    if (!parts) return void 0;
    const base = REGIONAL_EVENTS.find((event) => event.region === region && event.month === parts.month);
    if (!base) return void 0;
    const matching = queryGlobalEvents({ region, date, timeZone }).filter((event) => event.region === region && event.category === "cultural").sort((a, b) => b.priority - a.priority)[0];
    return matching ? { ...base, name: matching.name, theme: matching.theme, motif: matching.motif, callout: matching.callout, festivalTag: matching.id } : base;
  }

  // src/adapters/llmStrategist.ts
  var LLM_PROVIDER_PRESETS = [
    { id: "openai", label: "OpenAI", defaultEndpointUrl: "https://api.openai.com/v1/chat/completions", defaultModel: "gpt-4o-mini", requiresApiKey: true },
    { id: "gemini", label: "Google Gemini", defaultEndpointUrl: "https://generativelanguage.googleapis.com/v1beta", defaultModel: "gemini-2.5-flash", requiresApiKey: true },
    { id: "anthropic", label: "Anthropic Claude", defaultEndpointUrl: "https://api.anthropic.com/v1/messages", defaultModel: "claude-sonnet-4-20250514", requiresApiKey: true },
    { id: "openrouter", label: "OpenRouter", defaultEndpointUrl: "https://openrouter.ai/api/v1/chat/completions", defaultModel: "openai/gpt-4o-mini", requiresApiKey: true },
    { id: "groq", label: "Groq", defaultEndpointUrl: "https://api.groq.com/openai/v1/chat/completions", defaultModel: "llama-3.3-70b-versatile", requiresApiKey: true },
    { id: "ollama", label: "Ollama (Local)", defaultEndpointUrl: "http://localhost:11434/v1/chat/completions", defaultModel: "llama3.2", requiresApiKey: false },
    { id: "custom", label: "Custom OpenAI-Compatible", defaultEndpointUrl: "", defaultModel: "", requiresApiKey: true }
  ];
  function resolveProviderPresets(overrides) {
    const runtime = globalThis.__DYNO_LLM_PRESETS__;
    const validRuntime = {};
    if (runtime && typeof runtime === "object" && !Array.isArray(runtime)) for (const [id, value] of Object.entries(runtime)) {
      if (!["gemini", "openai", "anthropic", "ollama", "openrouter", "groq", "custom"].includes(id)) continue;
      if (typeof value === "string" && value.trim()) validRuntime[id] = value.trim();
      else if (value && typeof value === "object" && !Array.isArray(value)) {
        const item = value;
        const normalized = {};
        if (typeof item.defaultModel === "string" && item.defaultModel.trim()) normalized.defaultModel = item.defaultModel.trim();
        if (typeof item.defaultEndpointUrl === "string") normalized.defaultEndpointUrl = item.defaultEndpointUrl.trim();
        if (Object.keys(normalized).length) validRuntime[id] = normalized;
      }
    }
    return LLM_PROVIDER_PRESETS.map((preset) => {
      const override = overrides?.[preset.id] ?? validRuntime[preset.id];
      if (typeof override === "string") return { ...preset, defaultModel: override };
      if (override) return { ...preset, ...override };
      return preset;
    });
  }
  var SYSTEM_PROMPT = "You are a guarded UX mutation strategist. Return strict JSON only. Prioritize laggingContexts, reuse winningTraits where appropriate, and avoid patterns listed in avoidPatterns.";
  var presetFor = (id) => resolveProviderPresets().find((preset) => preset.id === id);
  function gateCandidates(ast, candidates, environment) {
    const acceptedArms = [];
    const rejectedCandidates = [];
    for (const candidate of candidates) {
      if (!isValidMutationArmShape(candidate)) {
        rejectedCandidates.push({ candidate, issues: [{ code: "invalid-mutation-reference", message: "Strategist output is not a valid mutation arm." }] });
        continue;
      }
      const result = verifyCandidateArm(ast, candidate, environment);
      if (result.accepted) acceptedArms.push(candidate);
      else rejectedCandidates.push({ candidate, issues: result.issues });
    }
    return { acceptedArms, rejectedCandidates };
  }
  function makeFallback(input, digest, now = Date.now()) {
    const { ast, policy, existingArms, environment } = input;
    const used = new Set(existingArms.map((arm) => arm.id));
    const base = existingArms[0];
    const sectionOrder = ast.sections.map((section2) => section2.id);
    const locked = (id) => {
      const section2 = ast.sections.find((item) => item.id === id);
      return section2?.locked || section2?.kind === "locked-scene";
    };
    const lowSignal = Object.values(policy.contextPosteriors).flatMap((posteriors) => Object.values(posteriors)).some((posterior) => posterior.beta > posterior.alpha * 1.5);
    const constrained = environment.context.device === "mobile" || environment.context.network === "slow" || environment.performanceTier === "constrained";
    const returning = environment.context.visitorType === "returning";
    const event = resolveRegionalEvent(environment.context.region, now, environment.localTimeZone);
    const palette2 = base?.themePalette ?? { background: "#ffffff", foreground: "#172033", accent: "#2563eb", ctaBackground: "#173b82", ctaForeground: "#ffffff" };
    const allowed = ast.metadata?.allowedCopy;
    const approved = (key) => Array.isArray(allowed) ? allowed.includes(key) || allowed.includes(key.split(".")[0]) : Boolean(allowed && typeof allowed === "object" && Object.hasOwn(allowed, key) && allowed[key] === true);
    const copyOverrides = {};
    for (const section2 of ast.sections) {
      if (section2.locked || section2.kind === "locked-scene" || section2.required || section2.id === ast.primaryCtaId) continue;
      for (const field of ["heading", "text"]) {
        const key = `${section2.id}.${field}`;
        if (approved(key) && environment.allowCopyOverrides !== false) copyOverrides[key] = field === "heading" ? event ? `${event.name} highlights` : "Explore what matters" : event ? `Discover ideas for ${event.name}.` : "See how this approach can help.";
      }
    }
    const first = { id: used.has("strategist-fast-path") ? "strategist-fast-path-2" : "strategist-fast-path", layoutMode: constrained ? "compact-stack" : digest.winningTraits.layoutMode ?? "two-col-fast", sectionOrder, collapsedIds: [], ctaPlacement: constrained ? "sticky-bottom" : digest.winningTraits.ctaPlacement ?? (returning ? "full-width-fast" : "hero"), themePalette: palette2, density: constrained ? "compact" : digest.winningTraits.density ?? "comfortable", motionTier: digest.winningTraits.motionTier ?? "static-lite", ...Object.keys(copyOverrides).length ? { copyOverrides } : {} };
    const candidates = [first];
    if (!constrained && !environment.prefersReducedMotion && !environment.context.reducedMotionPref) {
      const movable = sectionOrder.filter((id) => !locked(id));
      const proofFirst = [...sectionOrder];
      const proofId = proofFirst.find((id) => ast.sections.find((section2) => section2.id === id)?.kind === "proof");
      if (proofId) {
        const slots = proofFirst.map((id, index) => ({ id, index })).filter((item) => !locked(item.id)).map((item) => item.index);
        const ordered = [...movable].filter((id) => id === proofId).concat(movable.filter((id) => id !== proofId));
        slots.forEach((slot, index) => {
          proofFirst[slot] = ordered[index];
        });
      }
      candidates.push({ ...first, id: used.has("strategist-proof-first") ? "strategist-proof-first-2" : "strategist-proof-first", layoutMode: "split-hero", ctaPlacement: "hero", density: "spacious", sectionOrder: proofFirst, themePalette: event?.theme ?? (base?.themePalette.background === "#fffaf0" ? { background: "#f0f9ff", foreground: "#0c1b2a", accent: "#0369a1", ctaBackground: "#0c4a6e", ctaForeground: "#ffffff" } : { background: "#fffaf0", foreground: "#2b1808", accent: "#b45309", ctaBackground: "#92400e", ctaForeground: "#ffffff" }) });
    }
    const lagging = digest.laggingContexts[0];
    const reflection = lagging ? ` Prioritize lagging context ${lagging.contextKey} (${lagging.pulls.toFixed(1)} pulls, best rate ${(lagging.bestRate * 100).toFixed(0)}%).` : "";
    const insight = `${constrained ? "Mobile or slow-network contexts favor a compact, static path with a persistent primary CTA." : lowSignal ? "A deterministic test will explore a clearer proof order and faster CTA path." : "A deterministic baseline test will compare a faster CTA path with a proof-led presentation."}${reflection}${event ? ` Illustrative ${event.name} visual preset is available for ${event.region}.` : ""}`;
    return { insight, candidates };
  }
  function objectValue(value) {
    return value && typeof value === "object" ? value : {};
  }
  function parseProposal(content) {
    if (typeof content !== "string") return void 0;
    const cleaned = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    try {
      const parsed = JSON.parse(cleaned);
      const record = objectValue(parsed);
      if (typeof record.insight !== "string" || !Array.isArray(record.candidates)) return void 0;
      return { insight: record.insight, candidates: record.candidates };
    } catch {
      return void 0;
    }
  }
  function buildProviderRequest(provider, url, model, apiKey, systemPrompt, userPrompt) {
    const jsonHeaders = { "Content-Type": "application/json" };
    if (provider === "gemini") {
      const endpoint = /:(?:generateContent|streamGenerateContent)$/.test(url) ? url : `${url.replace(/\/+$/, "")}/models/${encodeURIComponent(model)}:generateContent`;
      return { url: endpoint, init: { method: "POST", headers: { ...jsonHeaders, ...apiKey ? { "x-goog-api-key": apiKey } : {} }, body: JSON.stringify({ systemInstruction: { parts: [{ text: systemPrompt }] }, contents: [{ role: "user", parts: [{ text: userPrompt }] }], generationConfig: { temperature: 0, responseMimeType: "application/json" } }) }, extract: (body) => {
        const candidate = objectValue(objectValue(body).candidates instanceof Array ? objectValue(body).candidates[0] : void 0);
        const content = objectValue(candidate.content);
        return Array.isArray(content.parts) ? content.parts.map((part) => objectValue(part).text ?? "").join("") : void 0;
      } };
    }
    if (provider === "anthropic") {
      return { url, init: { method: "POST", headers: { ...jsonHeaders, ...apiKey ? { "x-api-key": apiKey } : {}, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, body: JSON.stringify({ model, max_tokens: 1500, temperature: 0, system: systemPrompt, messages: [{ role: "user", content: userPrompt }] }) }, extract: (body) => Array.isArray(objectValue(body).content) ? objectValue(body).content.filter((block) => objectValue(block).type === "text").map((block) => objectValue(block).text ?? "").join("") : void 0 };
    }
    return { url, init: { method: "POST", headers: { ...jsonHeaders, ...apiKey ? { Authorization: `Bearer ${apiKey}` } : {} }, body: JSON.stringify({ model, messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }], temperature: 0 }) }, extract: (body) => {
      const choices = objectValue(body).choices;
      return Array.isArray(choices) ? objectValue(objectValue(choices[0]).message).content : void 0;
    } };
  }
  function resolveConfig(config) {
    if (!config) return void 0;
    const provider = config.provider ?? "custom";
    const preset = presetFor(provider);
    const endpointUrl = config.endpointUrl === void 0 ? preset.defaultEndpointUrl : config.endpointUrl.trim();
    const model = config.model === void 0 ? preset.defaultModel : config.model.trim();
    if (!endpointUrl || !model) return void 0;
    try {
      const parsed = new URL(endpointUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return void 0;
    } catch {
      return void 0;
    }
    return { provider, endpointUrl, model, ...config.apiKey ? { apiKey: config.apiKey } : {} };
  }
  function isLocalEndpoint(endpointUrl) {
    const hostname = new URL(endpointUrl).hostname.toLowerCase();
    return hostname === "localhost" || hostname === "localhost.test" || hostname.endsWith(".localhost") || hostname === "127.0.0.1" || hostname === "[::1]";
  }
  async function requestEndpoint(input, telemetryDigest) {
    const config = resolveConfig(input.llmConfig);
    if (!config) return void 0;
    const preset = presetFor(config.provider);
    const local = isLocalEndpoint(config.endpointUrl);
    if (preset.requiresApiKey && !config.apiKey && !local) return void 0;
    const systemPrompt = SYSTEM_PROMPT;
    const userPrompt = JSON.stringify({ ast: input.ast, policy: input.policy, existingArms: input.existingArms, environment: input.environment, telemetryDigest, output: "Return only JSON: { insight: string, candidates: MutationVariantArm[] }." });
    const request = buildProviderRequest(config.provider, config.endpointUrl, config.model, config.apiKey, systemPrompt, userPrompt);
    const controller = new AbortController();
    const timeout = globalThis.setTimeout(() => controller.abort(), 8e3);
    try {
      const response = await fetch(request.url, { ...request.init, signal: controller.signal });
      if (!response.ok) return void 0;
      const body = await response.json();
      const proposal = parseProposal(request.extract(body));
      return proposal ? { proposal, provider: config.provider } : void 0;
    } catch {
      return void 0;
    } finally {
      globalThis.clearTimeout(timeout);
    }
  }
  async function proposeMutationVariants(input) {
    const telemetryDigest = buildTelemetryDigest(input.policy, input.existingArms, { now: input.now, avoidArmIds: input.avoidArmIds });
    const endpoint = await requestEndpoint(input, telemetryDigest);
    const proposal = endpoint?.proposal ?? makeFallback(input, telemetryDigest, input.now);
    return { insight: proposal.insight, ...gateCandidates(input.ast, proposal.candidates, input.environment), mode: endpoint ? "endpoint" : "fallback", telemetryDigest, ...endpoint ? { provider: endpoint.provider } : {} };
  }

  // src/sdk/controlPanel.ts
  var el = (tag, text) => {
    const node = document.createElement(tag);
    if (text !== void 0) node.textContent = text;
    return node;
  };
  var css = `:host{all:initial;display:block;color:#0f172a;font:14px/1.45 system-ui,sans-serif}:host(.floating){position:fixed;inset:0 0 0 auto;z-index:2147483646}*{box-sizing:border-box}aside{width:min(520px,100vw);height:100dvh;overflow:auto;background:#f8fafc;border-left:1px solid #dbe3ef;box-shadow:-12px 0 40px #0f172a22;padding:18px}.top{display:flex;align-items:center;gap:8px}.brand{font-size:19px;font-weight:800;margin-right:auto}.chip,.pill{border-radius:999px;padding:4px 9px;background:#e0e7ff;color:#3730a3;font-size:11px;font-weight:700}.pill{background:#dcfce7;color:#166534}button,input,select,textarea{font:inherit;color:#0f172a;background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:8px;width:100%;margin:4px 0}button{cursor:pointer;background:#1d4ed8;border-color:#1d4ed8;color:#fff;font-weight:700}button.secondary,button.close,.card{color:#0f172a}.close{width:auto;background:#fff;color:#334155}button.secondary{background:#fff;border-color:#cbd5e1}.tabs{display:flex;gap:6px;margin:14px 0}.tabs button{font-size:12px}.tabs button[aria-selected=true]{background:#0f172a;border-color:#0f172a}.pane[hidden]{display:none}.card{border:1px solid #dbe3ef;border-radius:12px;background:#fff;padding:12px;margin:8px 0;text-align:left;font-weight:500}.card:hover,.card:active{color:#0f172a;background:#fff}.card.active{border-color:#2563eb;box-shadow:0 0 0 2px #bfdbfe}.card-head,.row{display:flex;align-items:center;gap:8px}.card-head strong{flex:1;color:#0f172a;font-weight:700}.card-head span{color:#334155;font-size:12px}.pillrow{display:flex;gap:5px;flex-wrap:wrap}.pillrow span{border-radius:999px;background:#f1f5f9;padding:3px 8px;font-size:11px;color:#334155;font-weight:600}.summary{color:#475569}.status{min-height:24px;border-radius:8px;background:#eff6ff;color:#1e40af;padding:7px 10px;margin:10px 0}.insight{white-space:pre-wrap;color:#334155}.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}label{display:block;color:#475569;font-size:12px;font-weight:650}h2{font-size:16px;margin:16px 0 8px}h3{font-size:13px;margin:12px 0 6px}textarea{min-height:110px}table{width:100%;font-size:12px;border-collapse:collapse}td,th{text-align:left;padding:7px;border-bottom:1px solid #e2e8f0;vertical-align:top}li{margin:5px 0;color:#475569}.muted{color:#64748b;font-size:12px}`;
  function mountOnSiteControlPanel(bridge, mountTarget) {
    let render = () => void 0;
    const host = el("div");
    host.setAttribute("data-dyno-lock", "true");
    host.setAttribute("data-dyno-control-host", "true");
    if (!mountTarget) host.classList.add("floating");
    const root = host.attachShadow({ mode: "open" });
    root.append(el("style", css));
    const panel = el("aside");
    const header = el("div");
    header.className = "top";
    const title = el("span", "Dyno-Dan Studio");
    title.className = "brand";
    const activeChip = el("span", "No active variant");
    activeChip.className = "chip";
    const connection = el("span", "Local Preview");
    connection.className = "pill";
    const close = el("button", "Close");
    close.className = "close";
    close.addEventListener("click", () => {
      bridge.closeControl();
      cleanup();
    });
    header.append(title, activeChip, connection, close);
    panel.append(header);
    const status = el("div");
    status.className = "status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.textContent = "Ready.";
    panel.append(status);
    const nav = el("nav");
    nav.className = "tabs";
    nav.setAttribute("aria-label", "Control panel tabs");
    panel.append(nav);
    const panes = {};
    const tabButtons = {};
    const pane = (id, label) => {
      const button = el("button", label);
      button.type = "button";
      button.setAttribute("role", "tab");
      button.addEventListener("click", () => showTab(id));
      nav.append(button);
      tabButtons[id] = button;
      const section2 = el("section");
      section2.className = "pane";
      section2.setAttribute("role", "tabpanel");
      panes[id] = section2;
      panel.append(section2);
      return section2;
    };
    function showTab(id) {
      for (const [key, section2] of Object.entries(panes)) section2.hidden = key !== id;
      for (const [key, button] of Object.entries(tabButtons)) button.setAttribute("aria-selected", String(key === id));
    }
    const live = pane("live", "Variants & Live");
    const insights = pane("insights", "Test & Insights");
    const advanced = pane("advanced", "Advanced");
    showTab("live");
    const summary = el("p");
    summary.className = "summary";
    live.append(el("h2", "Your live experience"), summary);
    const cards = el("div");
    live.append(el("h2", "Verified variants"), cards);
    const selectorLabel = el("label", "Preview variant");
    const armSelect = el("select");
    armSelect.setAttribute("aria-label", "Preview verified arm");
    selectorLabel.append(armSelect);
    live.append(selectorLabel);
    const previewButton = el("button", "Preview Arm");
    previewButton.className = "secondary";
    live.append(previewButton);
    const previewSelection = () => {
      const state = bridge.getSnapshot();
      const arm = state.arms?.find((item) => item.id === armSelect.value);
      if (!arm) return;
      const ok = bridge.previewArm(arm);
      status.textContent = ok ? `Switched live view to ${arm.id}.` : `Could not preview ${arm.id}; verification blocked it.`;
      render();
    };
    armSelect.addEventListener("change", previewSelection);
    previewButton.addEventListener("click", previewSelection);
    const ai = el("button", "Evolve Variants with AI");
    const breed = el("button", "Breed New Variant (Genetic)");
    breed.className = "secondary";
    const insight = el("div");
    insight.className = "card insight";
    insight.setAttribute("aria-live", "polite");
    live.append(ai, breed, insight);
    const presets = resolveProviderPresets();
    const provider = el("select");
    provider.setAttribute("aria-label", "LLM provider");
    for (const preset of presets) {
      const option = el("option", preset.label);
      option.value = preset.id;
      provider.append(option);
    }
    const endpoint = el("input");
    endpoint.setAttribute("aria-label", "Endpoint URL");
    endpoint.placeholder = "Endpoint URL";
    const model = el("input");
    model.setAttribute("aria-label", "Model");
    model.placeholder = "Model";
    const apiKey = el("input");
    apiKey.type = "password";
    apiKey.autocomplete = "off";
    apiKey.placeholder = "API key (memory only)";
    provider.addEventListener("change", () => {
      const preset = presets.find((item) => item.id === provider.value);
      if (preset) {
        endpoint.value = preset.defaultEndpointUrl;
        model.value = preset.defaultModel;
      }
      apiKey.value = "";
    });
    provider.dispatchEvent(new Event("change"));
    const adminToken = el("input");
    adminToken.type = "password";
    adminToken.autocomplete = "off";
    adminToken.setAttribute("aria-label", "Admin token (memory only)");
    adminToken.placeholder = "Admin token (memory only)";
    const unlock = el("button", "Unlock Admin View");
    const authStatus = el("p");
    authStatus.setAttribute("role", "status");
    unlock.addEventListener("click", () => {
      void bridge.authorizeAdmin(adminToken.value).then((result) => {
        authStatus.textContent = result.ok ? "Admin view unlocked." : result.error ?? "Admin authorization failed.";
        render();
      });
    });
    const reset = el("button", "Reset Policy");
    reset.className = "secondary";
    reset.addEventListener("click", () => {
      void bridge.resetPolicy(adminToken.value);
    });
    const clear = el("button", "Clear Stickiness");
    clear.className = "secondary";
    clear.addEventListener("click", () => bridge.clearStickiness());
    advanced.append(el("h2", "Shared Server Admin"), adminToken, unlock, authStatus, reset, clear, el("h2", "AI Provider Settings"), provider, endpoint, model, apiKey);
    const policyText = el("textarea");
    policyText.readOnly = true;
    policyText.setAttribute("aria-label", "Read-only policy snapshot");
    const refresh = el("button", "Refresh Snapshot");
    refresh.className = "secondary";
    refresh.addEventListener("click", render);
    const activity = el("ul");
    advanced.append(el("h2", "Policy Snapshot & Activity"), policyText, refresh, activity);
    const region = el("select");
    region.setAttribute("aria-label", "Simulation region");
    for (const item of ["US", "IN", "DE", "JP", "RU"]) {
      const option = el("option", item);
      option.value = item;
      region.append(option);
    }
    const month = el("select");
    month.setAttribute("aria-label", "Event Month");
    for (let item = 1; item <= 12; item++) {
      const option = el("option", String(item));
      option.value = String(item);
      month.append(option);
    }
    const device = el("select");
    device.setAttribute("aria-label", "Simulation device");
    for (const item of ["desktop", "mobile"]) {
      const option = el("option", item);
      option.value = item;
      device.append(option);
    }
    const network = el("select");
    network.setAttribute("aria-label", "Simulation network");
    for (const item of ["fast", "slow"]) {
      const option = el("option", item);
      option.value = item;
      network.append(option);
    }
    const runSimulation = el("button", "Run Site Simulation");
    const simulationResult = el("p");
    simulationResult.setAttribute("aria-live", "polite");
    runSimulation.addEventListener("click", () => {
      const state = bridge.getSnapshot();
      if (!state.ast || !state.policy || !state.arms?.length) {
        simulationResult.textContent = "Site simulation needs a verified site model and variants.";
        return;
      }
      const ctx = { ...state.context, region: region.value, device: device.value, network: network.value };
      const timestamp = Date.UTC(2026, Number(month.value) - 1, 15, 12);
      const result = simulateVisitorCohort(state.ast, state.arms, state.policy, 50, { contexts: [ctx], seed: 42, now: () => timestamp });
      simulationResult.textContent = `Simulated ${result.events.length} visitors \xB7 ${(result.conversionRate * 100).toFixed(1)}% conversion \xB7 ${resolveRegionalEvent(ctx.region, timestamp, state.context.timeZone)?.name ?? "No regional event"}. Live visitor state was not changed.`;
    });
    insights.append(el("h2", "Location & Event Sandbox"));
    const simFields = el("div");
    simFields.className = "grid";
    for (const [label, control] of [["Region", region], ["Event Month", month], ["Device", device], ["Network", network]]) {
      const field = el("label", label);
      field.append(control);
      simFields.append(field);
    }
    insights.append(simFields, runSimulation, simulationResult, el("h2", "Segment Insights & Power Guidance"));
    const posterior = el("div");
    insights.append(posterior);
    ai.addEventListener("click", () => {
      const state = bridge.getSnapshot();
      if (!state.ast || !state.environment || !state.policy) {
        status.textContent = "Variant generation needs a loaded site policy.";
        return;
      }
      status.textContent = "Generating variants...";
      insight.textContent = "The strategist is checking verified changes.";
      void proposeMutationVariants({ ast: state.ast, policy: state.policy, existingArms: state.arms ?? [], environment: state.environment, llmConfig: { provider: provider.value, endpointUrl: endpoint.value, model: model.value, apiKey: apiKey.value } }).then(async (result) => {
        let admitted = 0;
        let remoteRejected = false;
        for (const candidate of result.acceptedArms) {
          const ok = await bridge.admitArm(candidate, adminToken.value || void 0);
          const events = bridge.getSnapshot().recentEvents ?? [];
          if (ok || events.some((event) => typeof event === "object" && event !== null && "type" in event && "armId" in event && event.type === "arm-admitted" && event.armId === candidate.id)) admitted++;
          if (!ok && events.some((event) => typeof event === "object" && event !== null && "type" in event && "armId" in event && event.type === "remote-admit-failed" && event.armId === candidate.id)) remoteRejected = true;
        }
        const latest = bridge.getSnapshot();
        status.textContent = remoteRejected ? "Previewing locally, but shared server rejected publishing (check Admin Token)." : admitted && latest.syncMode === "remote-policy" && !adminToken.value.trim() ? "Local preview active (enter Admin Token in Advanced to publish)." : admitted ? `Generated & live: ${latest.activeArm?.id ?? "variant"}` : "No new unique variants matched verification constraints.";
        insight.textContent = `${result.insight}
Accepted: ${admitted}; rejected: ${result.rejectedCandidates.length}.`;
        render();
        if (latest.activeArm) armSelect.value = latest.activeArm.id;
      }).catch((error) => {
        status.textContent = `Variant generation failed: ${String(error)}`;
      });
    });
    breed.addEventListener("click", () => {
      const state = bridge.getSnapshot();
      if (!state.ast || !state.environment || !state.policy || !state.arms?.length) {
        status.textContent = "Genetic breeding needs a loaded site policy.";
        return;
      }
      status.textContent = "Generating variants...";
      let candidate = evolveVariantGeneration({ ast: state.ast, arms: state.arms, policy: state.policy, environment: state.environment }).childArm;
      if (state.ast.sections.filter((section2) => !section2.locked && section2.kind !== "locked-scene").length < 2) {
        const base = state.arms[0];
        const layouts2 = ["split-hero", "compact-stack", "two-col-fast", "parallax-showcase"];
        const layoutMode = layouts2.find((item) => item !== base.layoutMode) ?? "compact-stack";
        candidate = { ...base, id: `genetic-${Date.now().toString(36)}`, layoutMode, density: base.density === "compact" ? "spacious" : "compact", themePalette: { ...base.themePalette }, sectionOrder: [...base.sectionOrder], collapsedIds: [...base.collapsedIds] };
      }
      void bridge.admitArm(candidate, adminToken.value || void 0).then((ok) => {
        const latest = bridge.getSnapshot();
        const remoteRejected = !ok && latest.activeArm?.id === candidate.id && (latest.recentEvents ?? []).some((event) => typeof event === "object" && event !== null && "type" in event && "armId" in event && event.type === "remote-admit-failed" && event.armId === candidate.id);
        status.textContent = remoteRejected ? "Previewing locally, but shared server rejected publishing (check Admin Token)." : ok && latest.syncMode === "remote-policy" && !adminToken.value.trim() ? "Local preview active (enter Admin Token in Advanced to publish)." : ok ? `Generated & live: ${candidate.id}` : "The generated genes did not pass verification or were already present.";
        insight.textContent = ok || remoteRejected ? `Genetic variant ${candidate.id} is previewed locally. Genes: ${candidate.layoutMode}, ${candidate.density}, ${candidate.ctaPlacement}.` : "The generated genes did not pass verification or were already present.";
        render();
      });
    });
    const renderPosteriors = (state) => {
      posterior.replaceChildren();
      if (state.syncMode === "remote-policy" && !bridge.adminAuthorized) {
        posterior.textContent = "Enter admin token and unlock to view full context posteriors and policy snapshot. Unlock in Advanced tab.";
        return;
      }
      if (state.policy && state.arms?.length) {
        const report = computeBaselineLiftReport(state.arms, state.policy);
        const lift = el("p", `Baseline lift: ${report.summary} ${report.confident95 ? "95% confidence reached." : "95% confidence not reached."}`);
        lift.className = "lift-report";
        posterior.append(lift);
      }
      const table = el("table");
      const head = el("tr");
      for (const text of ["Context", "Best Variant", "Conversion", "Confidence / Power"]) head.append(el("th", text));
      table.append(head);
      const details = el("div");
      for (const [key, values] of Object.entries(state.policy?.contextPosteriors ?? {})) {
        const entries = Object.values(values);
        if (!entries.length) continue;
        const best = entries.reduce((a, b) => a.alpha / (a.alpha + a.beta) >= b.alpha / (b.alpha + b.beta) ? a : b);
        const power = assessContextPower(values, { now: Date.now(), decayFactor: state.policy?.decayFactor ?? 0.98 });
        const row = el("tr");
        row.append(el("td", key), el("td", best.armId), el("td", `${(100 * best.alpha / (best.alpha + best.beta)).toFixed(1)}%`), el("td", `${power.status}: ${power.summary}`));
        table.append(row);
        const detail = el("details");
        detail.append(el("summary", `${key} \xB7 Posterior \u03B1 / \u03B2 details`), el("p", entries.map((item) => `${item.armId}: ${item.alpha.toFixed(1)} / ${item.beta.toFixed(1)}`).join(" \xB7 ")));
        details.append(detail);
      }
      if (table.rows.length === 1) posterior.append(el("p", "No segment learning yet. Global priors are active."));
      else posterior.append(table, details);
    };
    render = () => {
      const state = bridge.getSnapshot();
      const arms = state.arms ?? [];
      activeChip.textContent = state.activeArm?.id ?? "No active variant";
      connection.textContent = state.syncMode === "remote-policy" ? "Shared Server" : "Local Preview";
      summary.textContent = `Layout ${state.activeArm?.layoutMode ?? "\u2014"} \xB7 CTA ${state.activeArm?.ctaPlacement ?? "\u2014"} \xB7 motion ${state.motionTier ?? "\u2014"} \xB7 ${state.regionalEvent?.name ?? "no regional preset"} \xB7 ${state.session ? "session sticky" : "no sticky session"}.`;
      const selected = state.activeArm?.id ?? armSelect.value;
      armSelect.replaceChildren(...arms.map((arm) => {
        const option = el("option", arm.id);
        option.value = arm.id;
        option.selected = arm.id === selected;
        return option;
      }));
      if (selected && arms.some((arm) => arm.id === selected)) armSelect.value = selected;
      else if (state.activeArm) armSelect.value = state.activeArm.id;
      cards.replaceChildren(...arms.map((arm) => {
        const card = el("button");
        card.className = `card${state.activeArm?.id === arm.id ? " active" : ""}`;
        card.type = "button";
        card.setAttribute("aria-label", `Preview variant ${arm.id}`);
        const line = el("div");
        line.className = "card-head";
        const rate = state.policy?.globalPriors[arm.id];
        line.append(el("strong", arm.id), el("span", rate ? `Conversion ${(100 * rate.alpha / (rate.alpha + rate.beta)).toFixed(1)}%` : "Conversion \u2014"));
        const pills = el("div");
        pills.className = "pillrow";
        pills.append(el("span", arm.layoutMode), el("span", arm.ctaPlacement), el("span", arm.density));
        card.append(line, pills);
        card.addEventListener("click", () => {
          armSelect.value = arm.id;
          previewSelection();
        });
        return card;
      }));
      renderPosteriors(state);
      const locked = state.syncMode === "remote-policy" && !bridge.adminAuthorized;
      if (locked) policyText.value = "Admin unlock required.";
      else policyText.value = JSON.stringify({ policy: state.policy, arms }, null, 2);
      activity.replaceChildren(...(state.recentEvents ?? []).slice(-10).map((item) => el("li", typeof item === "object" && item && "type" in item ? String(item.type) : JSON.stringify(item))));
    };
    root.append(panel);
    (mountTarget ?? document.documentElement ?? document.body).append(host);
    const isolate = (event) => event.stopPropagation();
    for (const type of ["click", "input", "change"]) host.addEventListener(type, isolate);
    const unsubscribe = bridge.subscribe(render);
    render();
    let mounted = true;
    function cleanup() {
      if (!mounted) return;
      mounted = false;
      unsubscribe();
      for (const type of ["click", "input", "change"]) host.removeEventListener(type, isolate);
      host.remove();
    }
    return cleanup;
  }

  // src/sdk/controlEntry.ts
  globalThis.DynoDanControl = { mount: mountOnSiteControlPanel };
  return __toCommonJS(controlEntry_exports);
})();
