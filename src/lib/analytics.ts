import { track } from "@vercel/analytics";

// Event names go to Umami as they are: keep them under 50 characters.
export type Evento =
  | "click_installa"
  | "download_beta"
  | "checkup_start"
  | "checkup_done"
  | "checkup_email"
  | "newsletter_ok"
  | "click_prova"
  | "click_prenota"
  | "click_checkup"
  | "click_account"
  | "download_strumento"
  | "click_avvio"
  | "click_candidatura"
  | "candidatura_ok"
  | "contatto_inviato";

/** Allowed properties only. Never put emails or visitor URLs here. */
export type ProprietaEvento = {
  pagina?: string;
  /** "riserva": the fallback link shown when an automatic download did not start. */
  posizione?: "hero" | "chiusura" | "menu" | "footer" | "pagina" | "widget" | "riserva";
  fonte?: "newsletter" | "checkup" | "beta";
  /** Which free tool was downloaded with download_strumento (queue item 397): a short fixed slug. */
  strumento?: string;
};

declare global {
  interface Window {
    /** Set by the Umami script, loaded in production only (src/app/layout.tsx). */
    umami?: { track: (evento: string, dati?: Record<string, unknown>) => void };
  }
}

type ClientPostHog = { capture: (evento: string, proprieta?: Record<string, unknown>) => unknown };

let posthog: ClientPostHog | null = null;

/** Set by src/components/consenso/PostHog.tsx once PostHog is started after consent; null when consent is withdrawn. */
export function collegaPostHog(client: ClientPostHog | null) {
  posthog = client;
}

/** Sends the event to Vercel Analytics and, when they are loaded, to Umami and PostHog (same name, same properties). */
export function traccia(evento: Evento, props?: ProprietaEvento) {
  track(evento, props);
  if (typeof window !== "undefined") window.umami?.track(evento, props);
  posthog?.capture(evento, props);
}
