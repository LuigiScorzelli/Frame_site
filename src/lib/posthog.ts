import type { PostHogConfig } from "posthog-js";

// PostHog statistics (decision D45, 5/12/2026). Settings come from the posthog-js docs and its config types
// (node_modules/@posthog/types/dist/posthog-config.d.ts, posthog-js 1.457.11).

/** EU Cloud ingestion host, as documented for api_host ("use https://eu.i.posthog.com" for EU projects). */
export const POSTHOG_API_HOST = "https://eu.i.posthog.com";
/** EU Cloud app: only used for links back to PostHog, no events go there. */
export const POSTHOG_UI_HOST = "https://eu.posthog.com";

/**
 * Device properties posthog-js adds to every event, removed with property_denylist (names from posthog-js
 * 1.457.11, dist/module.js, the event properties builder). Kept on purpose:
 * - $raw_user_agent: input of the cookieless hash. PostHog drops a cookieless event without it
 *   ("cookieless_missing_ua") and deletes it after hashing, before storing the event (PostHog/posthog,
 *   nodejs/src/ingestion/common/cookieless/cookieless-manager.ts, stripPIIProperties).
 * - $host: also a hash input ("cookieless_missing_host").
 * - $session_id, $current_url, $pathname, $referrer and the utm_* parameters: needed for the statistics.
 */
export const PROPRIETA_DISPOSITIVO = [
  "$browser",
  "$browser_version",
  "$browser_language",
  "$browser_language_prefix",
  "$os",
  "$os_version",
  "$device",
  "$device_type",
  "$webview_app",
  "$webview_app_version",
  "$screen_height",
  "$screen_width",
  "$viewport_height",
  "$viewport_width",
  "$timezone",
  "$timezone_offset",
];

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
  // No person profiles at all, not even after identify() (which we never call). Luigi, 5/12/2026.
  person_profiles: "never",
  // Page views are captured by hand on every pathname change, so they stop as soon as consent is withdrawn.
  capture_pageview: false,
  capture_pageleave: false,
  // No scroll depth of the previous page on page views ($prev_pageview_*scroll*, $prev_pageview_*content*).
  disable_scroll_properties: true,
  // Device details the SDK adds to every event (Luigi, 5/12/2026). Removed in the browser, before sending.
  property_denylist: PROPRIETA_DISPOSITIVO,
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
