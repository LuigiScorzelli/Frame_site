import type { PostHogConfig } from "posthog-js";

// PostHog statistics (decision D45, 5/12/2026). Settings come from the posthog-js docs and its config types
// (node_modules/@posthog/types/dist/posthog-config.d.ts, posthog-js 1.457.11).

/** EU Cloud ingestion host, as documented for api_host ("use https://eu.i.posthog.com" for EU projects). */
export const POSTHOG_API_HOST = "https://eu.i.posthog.com";
/** EU Cloud app: only used for links back to PostHog, no events go there. */
export const POSTHOG_UI_HOST = "https://eu.posthog.com";

/**
 * Only what D45 measures: page views (sent by src/components/consenso/PostHog.tsx on each route) and the
 * traccia() events. No identification, no recordings, no surveys, no autocapture, no extra scripts.
 */
export const CONFIG_POSTHOG = {
  api_host: POSTHOG_API_HOST,
  ui_host: POSTHOG_UI_HOST,
  // No cookies, no local or session storage; PostHog hashes the visitor server-side. The project must have
  // cookieless mode turned on in its settings, otherwise these events are dropped.
  cookieless_mode: "always",
  // Documented default: anonymous visitors get no person profile. We never call identify() or alias().
  person_profiles: "identified_only",
  // Page views are captured by hand on every pathname change, so they stop as soon as consent is withdrawn.
  capture_pageview: false,
  capture_pageleave: false,
  autocapture: false,
  capture_heatmaps: false,
  capture_dead_clicks: false,
  rageclick: false,
  capture_exceptions: false,
  capture_performance: false,
  disable_session_recording: true,
  disable_surveys: true,
  disable_product_tours: true,
  disable_conversations: true,
  disable_web_experiments: true,
  // No recorder, survey or site-app scripts from PostHog's CDN, and no feature flag requests.
  disable_external_dependency_loading: true,
  advanced_disable_flags: true,
  // Never mark localhost visitors as test users: that would turn person processing on.
  internal_or_test_user_hostname: null,
} satisfies Partial<PostHogConfig>;

/**
 * Same rule as Umami (src/app/layout.tsx): production deployments only, or a preview built with
 * POSTHOG_ANCHE_PREVIEW=1. Without the project key PostHog never starts and the site works as before.
 */
export function posthogAttivo(env: { chiave?: string; vercelEnv?: string; anchePreview?: string }): boolean {
  if (!env.chiave) return false;
  return env.vercelEnv === "production" || (env.vercelEnv === "preview" && env.anchePreview === "1");
}
