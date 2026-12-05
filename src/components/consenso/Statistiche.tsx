"use client";

import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { useConsenso } from "@/lib/consenso";
import { FINALITA_STATISTICHE, IUBENDA_ATTIVO, statisticheAttive } from "@/lib/iubenda";
import StatistichePostHog from "@/components/consenso/PostHog";

/**
 * Cookieless statistics, mounted only after "Misurazione" consent (see FINALITA_STATISTICHE).
 * PostHog, Umami and Vercel Analytics also need iubenda configured (statisticheAttive); Speed Insights keeps
 * the plain consent rule. Events sent with traccia() before consent are dropped: nothing is queued
 * (Vercel's track() does nothing until <Analytics /> has defined window.va).
 */
export default function Statistiche({
  umamiWebsiteId,
  posthogChiave,
}: {
  umamiWebsiteId?: string;
  posthogChiave?: string;
}) {
  const consenso = useConsenso(FINALITA_STATISTICHE);
  if (!consenso) return null;
  const misura = statisticheAttive(IUBENDA_ATTIVO, consenso);
  return (
    <>
      {misura && <Analytics />}
      <SpeedInsights />
      {misura && umamiWebsiteId && (
        <Script src="https://cloud.umami.is/script.js" data-website-id={umamiWebsiteId} strategy="afterInteractive" />
      )}
      {misura && posthogChiave && <StatistichePostHog chiave={posthogChiave} />}
    </>
  );
}
