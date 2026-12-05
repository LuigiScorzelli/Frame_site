"use client";

import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { useConsenso } from "@/lib/consenso";
import { FINALITA_STATISTICHE, IUBENDA_ATTIVO, statisticheAttive } from "@/lib/iubenda";
import StatistichePostHog from "@/components/consenso/PostHog";

/**
 * Cookieless statistics, mounted only after "Misurazione" consent (see FINALITA_STATISTICHE).
 * All of them also need iubenda configured (statisticheAttive): without it nothing here starts.
 * Events sent with traccia() before consent are dropped: nothing is queued (Vercel's track() does nothing until
 * <Analytics /> has defined window.va).
 */
export default function Statistiche({
  umamiWebsiteId,
  posthogChiave,
}: {
  umamiWebsiteId?: string;
  posthogChiave?: string;
}) {
  const consenso = useConsenso(FINALITA_STATISTICHE);
  if (!statisticheAttive(IUBENDA_ATTIVO, consenso)) return null;
  return (
    <>
      <Analytics />
      <SpeedInsights />
      {umamiWebsiteId && (
        <Script src="https://cloud.umami.is/script.js" data-website-id={umamiWebsiteId} strategy="afterInteractive" />
      )}
      {posthogChiave && <StatistichePostHog chiave={posthogChiave} />}
    </>
  );
}
