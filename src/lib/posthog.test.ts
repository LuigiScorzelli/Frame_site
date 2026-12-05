import { describe, expect, it } from "vitest";
import { CONFIG_POSTHOG, POSTHOG_API_HOST, PROPRIETA_DISPOSITIVO, posthogAttivo } from "./posthog";

describe("CONFIG_POSTHOG", () => {
  it("sends to the EU host, cookieless, without profiles, recordings, surveys or autocapture", () => {
    expect(POSTHOG_API_HOST).toBe("https://eu.i.posthog.com");
    expect(CONFIG_POSTHOG).toMatchObject({
      api_host: "https://eu.i.posthog.com",
      cookieless_mode: "always",
      person_profiles: "never",
      disable_scroll_properties: true,
      autocapture: false,
      capture_heatmaps: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_external_dependency_loading: true,
    });
  });
});

describe("PROPRIETA_DISPOSITIVO", () => {
  it("drops browser, OS, screen, timezone and language, but keeps the cookieless hash inputs, session and UTM", () => {
    expect(CONFIG_POSTHOG.property_denylist).toBe(PROPRIETA_DISPOSITIVO);
    for (const p of ["$browser", "$os", "$screen_width", "$viewport_width", "$timezone", "$browser_language"]) {
      expect(PROPRIETA_DISPOSITIVO).toContain(p);
    }
    for (const p of ["$raw_user_agent", "$host", "$session_id", "$current_url", "$pathname", "$referrer"]) {
      expect(PROPRIETA_DISPOSITIVO).not.toContain(p);
    }
    expect(PROPRIETA_DISPOSITIVO.some((p) => p.startsWith("utm_"))).toBe(false);
  });
});

describe("posthogAttivo", () => {
  it("starts only in production, or in a preview built with POSTHOG_ANCHE_PREVIEW=1, and never without a key", () => {
    expect(posthogAttivo({ chiave: "k", vercelEnv: "production" })).toBe(true);
    expect(posthogAttivo({ chiave: "k", vercelEnv: "preview", anchePreview: "1" })).toBe(true);
    expect(posthogAttivo({ chiave: "k", vercelEnv: "preview" })).toBe(false);
    expect(posthogAttivo({ chiave: "k", vercelEnv: "development", anchePreview: "1" })).toBe(false);
    expect(posthogAttivo({ chiave: "k" })).toBe(false);
    expect(posthogAttivo({ chiave: "", vercelEnv: "production" })).toBe(false);
    expect(posthogAttivo({ vercelEnv: "production" })).toBe(false);
  });
});
