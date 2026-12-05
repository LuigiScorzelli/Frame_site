import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));

import { track } from "@vercel/analytics";
import { collegaPostHog, traccia } from "./analytics";

afterEach(() => {
  collegaPostHog(null);
  vi.clearAllMocks();
});

describe("traccia", () => {
  it("sends the same name and properties to Vercel Analytics and PostHog", () => {
    const capture = vi.fn();
    collegaPostHog({ capture });
    traccia("download_strumento", { pagina: "articolo", posizione: "pagina", strumento: "percorso-richieste" });
    const atteso = { pagina: "articolo", posizione: "pagina", strumento: "percorso-richieste" };
    expect(track).toHaveBeenCalledWith("download_strumento", atteso);
    expect(capture).toHaveBeenCalledWith("download_strumento", atteso);
  });

  it("sends nothing to PostHog before it is started or after consent is withdrawn", () => {
    const capture = vi.fn();
    traccia("click_installa", { pagina: "home" });
    collegaPostHog({ capture });
    collegaPostHog(null);
    traccia("click_installa", { pagina: "home" });
    expect(capture).not.toHaveBeenCalled();
    expect(track).toHaveBeenCalledTimes(2);
  });
});
